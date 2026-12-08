import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { createJournal, getNeighbors, getPost, getPosts } from '@/features/journal/lib/posts'
import PostPage from '@/features/journal/post/PostPage'
import { contactLinks } from '@/lib/content/contactLinks'
import type { PostSummary } from '@/lib/content/journalPost'
import { siteUrl } from '@/lib/utils/siteUrl'
import { en, pt } from '@/messages'
import JsonLd, { breadcrumbJsonLd, personJsonLd, postJsonLd, serializeJsonLd } from './jsonLd'
import { notAfterToday } from './notAfterToday'

const videoJournal = createJournal('src/features/journal/fixtures/video')
const postsWithVideos = (locale: 'pt' | 'en') => [
  ...getPosts(locale),
  ...videoJournal.getPosts(locale),
]

const setRequestLocale = vi.hoisted(() => vi.fn())

vi.mock('next-intl/server', () => ({ setRequestLocale }))

const base = siteUrl.replace(/\/+$/, '')
const ATTACK = '</script><script>alert(1)</script><!-- \u2028 & >'

describe('serializeJsonLd', () => {
  it('não deixa fechar o script nem abrir comentário, e o JSON continua igual ao lido', () => {
    const out = serializeJsonLd({ name: ATTACK })
    expect(out).not.toMatch(/<\/?script|<!--|[<>&\u2028\u2029]/i)
    expect(JSON.parse(out)).toEqual({ name: ATTACK })
  })

  it('o script renderizado tem uma só tag de fechamento', () => {
    const html = renderToString(<JsonLd data={{ headline: ATTACK }} />)
    expect(html.match(/<\/script>/g)).toHaveLength(1)
    expect(html).toMatch(/^<script type="application\/ld\+json">/)
  })
})

describe('Person na Home', () => {
  it.each(['pt', 'en'] as const)('em %s, descreve o Paulo com URL, foto e perfis', (locale) => {
    expect(personJsonLd(locale)).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Paulo Campos',
      url: `${base}/${locale}`,
      image: `${base}/imgs/profile-pic-lg.jpeg`,
      sameAs: [
        contactLinks.github,
        contactLinks.linkedin,
        contactLinks.medium,
        contactLinks.devto,
        contactLinks.tabnews,
      ],
    })
  })

  it.each(['pt', 'en'] as const)('em %s, declara os temas de que o Paulo entende', (locale) => {
    const data = personJsonLd(locale) as { knowsAbout?: string[] }
    expect(data.knowsAbout).toEqual(Object.values((locale === 'pt' ? pt : en).Seo.KnowsAbout))
    expect(data.knowsAbout?.length).toBeGreaterThanOrEqual(5)
  })

  it.each(['pt', 'en'] as const)('a Home em %s renderiza o Person do idioma', async (locale) => {
    const { default: Home } = await import('@/app/[locale]/page')
    const home = await Home({ params: Promise.resolve({ locale }) })
    const html = renderToString(
      <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
        {home}
      </NextIntlClientProvider>,
    )
    expect(setRequestLocale).toHaveBeenCalledWith(locale)
    expect(html).toContain(serializeJsonLd(personJsonLd(locale)))
  })
})

describe('dados estruturados do post', () => {
  it.each(['pt', 'en'] as const)('em %s, artigo é BlogPosting e vídeo é VideoObject', (locale) => {
    for (const post of postsWithVideos(locale)) {
      const url = `${base}/${locale}/journal/${post.slug}`
      const data = postJsonLd(locale, post)
      const shared = {
        '@context': 'https://schema.org',
        url,
        description: post.summary,
        datePublished: notAfterToday(post.date),
        inLanguage: locale === 'pt' ? 'pt-BR' : 'en',
        author: { '@type': 'Person', name: 'Paulo Campos', url: `${base}/${locale}` },
      }
      if (post.type === 'article')
        expect(data).toMatchObject({
          ...shared,
          '@type': 'BlogPosting',
          headline: post.title,
          image: `${url}/opengraph-image`,
          mainEntityOfPage: url,
        })
      else
        expect(data).toMatchObject({
          ...shared,
          '@type': 'VideoObject',
          name: post.title,
          uploadDate: notAfterToday(post.date),
          thumbnailUrl: [`${url}/opengraph-image`],
          embedUrl: `https://www.youtube.com/embed/${post.video?.id}`,
        })
    }
    expect(new Set(postsWithVideos(locale).map((post) => post.type))).toEqual(
      new Set(['article', 'video']),
    )
  })

  describe('dateModified', () => {
    const TODAY = new Date('2026-12-10T12:00:00Z')
    const base = () => getPosts('pt')
    const article = () => base().find((post) => post.type === 'article') as PostSummary
    const video = () => videoJournal.getPosts('pt')[0] as PostSummary

    it.each([
      ['artigo', article],
      ['vídeo', video],
    ])('o %s sem updatedAt não declara dateModified', (_, pick) => {
      const post = { ...pick(), updatedAt: undefined }
      expect(postJsonLd('pt', post, TODAY)).not.toHaveProperty('dateModified')
    })

    it.each([
      ['artigo', article],
      ['vídeo', video],
    ])('o %s com updatedAt declara dateModified com essa data', (_, pick) => {
      const post = { ...pick(), date: '2026-12-01', updatedAt: '2026-12-05' }
      expect(postJsonLd('pt', post, TODAY)).toMatchObject({
        datePublished: '2026-12-01',
        dateModified: '2026-12-05',
      })
    })

    it('um updatedAt no futuro é limitado a hoje', () => {
      const post = { ...article(), date: '2026-12-01', updatedAt: '2027-03-01' }
      expect(postJsonLd('pt', post, TODAY)).toMatchObject({ dateModified: '2026-12-10' })
    })
  })

  it.each(['pt', 'en'] as const)(
    'em %s, todo post declara a licença CC BY-NC 4.0, artigo ou vídeo',
    (locale) => {
      const posts = getPosts(locale)
      expect(posts.length).toBeGreaterThan(0)
      for (const post of posts)
        expect(postJsonLd(locale, post)).toMatchObject({
          license: 'https://creativecommons.org/licenses/by-nc/4.0/',
        })
    },
  )

  it.each([
    ['10-conceitos-modernos-em-javascript', 'BlogPosting'],
    ['entrega-pelo-menos-uma-vez', 'VideoObject'],
  ])('a página do post %s renderiza %s', async (slug, type) => {
    const source = type === 'VideoObject' ? videoJournal : { getPost, getNeighbors }
    const post = await source.getPost('pt', slug)
    if (!post) throw new Error('post')
    const html = renderToString(
      <NextIntlClientProvider locale="pt" messages={pt} timeZone="UTC">
        <PostPage post={post} neighbors={source.getNeighbors('pt', slug)} />
      </NextIntlClientProvider>,
    )
    expect(html).toContain(`"@type":"${type}"`)
  })
})

describe('BreadcrumbList', () => {
  it.each([
    ['pt', pt, 'about', '/sobre'],
    ['pt', pt, 'journal', '/journal'],
    ['en', en, 'projects', '/projetos'],
    ['en', en, 'contact', '/contato'],
    ['pt', pt, 'experience', '/experiencia'],
  ] as const)(
    'em %s, %s leva Início e a página, na ordem, com a URL de cada uma',
    (locale, catalog, page, path) => {
      expect(breadcrumbJsonLd(locale, { page })).toEqual({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: catalog.Layout.Nav.home,
            item: `${base}/${locale}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: catalog.Layout.Nav[page],
            item: `${base}/${locale}${path}`,
          },
        ],
      })
    },
  )

  it.each([
    ['pt', pt],
    ['en', en],
  ] as const)(
    'em %s, a política de IA leva Início e o título da própria página',
    (locale, catalog) => {
      expect(breadcrumbJsonLd(locale, { page: 'aiPolicy' })).toMatchObject({
        itemListElement: [
          { position: 1, name: catalog.Layout.Nav.home, item: `${base}/${locale}` },
          { position: 2, name: catalog.AiPolicy.Title, item: `${base}/${locale}/ai-policy` },
        ],
      })
    },
  )

  it('o post leva Início, Conteúdo e o título do post, com a URL do post no fim', () => {
    expect(
      breadcrumbJsonLd('pt', { page: 'journal', post: { slug: 'meu-post', title: 'Meu post' } }),
    ).toMatchObject({
      itemListElement: [
        { position: 1, name: pt.Layout.Nav.home, item: `${base}/pt` },
        { position: 2, name: pt.Layout.Nav.journal, item: `${base}/pt/journal` },
        { position: 3, name: 'Meu post', item: `${base}/pt/journal/meu-post` },
      ],
    })
  })

  it('o título do post com caracteres perigosos continua serializável sem fechar o script', () => {
    const data = breadcrumbJsonLd('en', { page: 'journal', post: { slug: 'x', title: ATTACK } })
    expect(serializeJsonLd(data)).not.toMatch(/<\/?script|<!--|[<>&\u2028\u2029]/i)
  })
})
