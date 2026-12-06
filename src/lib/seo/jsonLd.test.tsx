import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { getNeighbors, getPost, getPosts } from '@/features/journal/lib/posts'
import PostPage from '@/features/journal/post/PostPage'
import { contactLinks } from '@/lib/content/contactLinks'
import { siteUrl } from '@/lib/utils/siteUrl'
import { en, pt } from '@/messages'
import JsonLd, { personJsonLd, postJsonLd, serializeJsonLd } from './jsonLd'
import { notAfterToday } from './notAfterToday'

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
    for (const post of getPosts(locale)) {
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
    expect(new Set(getPosts(locale).map((post) => post.type))).toEqual(
      new Set(['article', 'video']),
    )
  })

  it.each([
    ['idempotencia-em-apis-de-pagamento', 'BlogPosting'],
    ['entrega-pelo-menos-uma-vez', 'VideoObject'],
  ])('a página do post %s renderiza %s', async (slug, type) => {
    const post = await getPost('pt', slug)
    if (!post) throw new Error('post')
    const html = renderToString(
      <NextIntlClientProvider locale="pt" messages={pt} timeZone="UTC">
        <PostPage post={post} neighbors={getNeighbors('pt', slug)} />
      </NextIntlClientProvider>,
    )
    expect(html).toContain(`"@type":"${type}"`)
  })
})
