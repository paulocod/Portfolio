import { describe, expect, it, vi } from 'vitest'
import { getPost, getPostSlugs } from '@/features/journal/lib/posts'
import { siteUrl } from '@/lib/utils/siteUrl'
import { en, pt } from '@/messages'
import { pageDescription } from './descriptions'
import { localizedMetadata } from './localizedMetadata'

vi.mock('next/font/google', () => {
  const font = () => ({ variable: 'fonte' })
  return { Inter: font, Space_Grotesk: font, Space_Mono: font }
})

vi.mock('next/font/local', () => ({ default: () => ({ variable: 'fonte' }) }))

const base = siteUrl.replace(/\/+$/, '')
const params = (locale: string) => Promise.resolve({ locale })

const PAGES = [
  ['home', ''],
  ['about', '/sobre'],
  ['projects', '/projetos'],
  ['experience', '/experiencia'],
  ['journal', '/journal'],
  ['contact', '/contato'],
  ['aiPolicy', '/ai-policy'],
] as const

describe('descrição por página e idioma', () => {
  it('cada página tem descrição própria nos dois idiomas, e o mesmo conjunto de chaves', () => {
    expect(Object.keys(pt.Seo.Descriptions).sort()).toEqual(Object.keys(en.Seo.Descriptions).sort())
    for (const locale of ['pt', 'en'] as const) {
      const texts = [...PAGES.map(([key]) => key), 'notFound' as const].map((key) =>
        pageDescription(locale, { key }),
      )
      for (const text of texts) expect(text.length).toBeGreaterThan(40)
      expect(new Set(texts).size).toBe(texts.length)
    }
    expect(pageDescription('pt', { key: 'home' })).not.toBe(pageDescription('en', { key: 'home' }))
  })
})

describe('localizedMetadata completa', () => {
  it.each(PAGES)(
    '%s declara descrição, Open Graph e Twitter no idioma da página',
    async (key, path) => {
      for (const locale of ['pt', 'en'] as const) {
        const metadata = await localizedMetadata(params(locale), path, { key })
        const canonical = `${base}/${locale}${path}`
        expect(metadata.description).toBe(pageDescription(locale, { key }))
        expect(metadata.alternates?.canonical).toBe(canonical)
        expect(metadata.openGraph).toMatchObject({
          type: 'website',
          siteName: 'Paulo Campos',
          title: metadata.title,
          description: metadata.description,
          url: canonical,
          locale: locale === 'pt' ? 'pt_BR' : 'en_US',
          alternateLocale: [locale === 'pt' ? 'en_US' : 'pt_BR'],
        })
        expect(metadata.twitter).toMatchObject({
          card: 'summary_large_image',
          title: metadata.title,
          description: metadata.description,
        })
      }
    },
  )

  it.each(['pt', 'en'] as const)(
    'em %s, as páginas filhas herdam a imagem padrão do idioma, que o openGraph da página apagaria',
    async (locale) => {
      const metadata = await localizedMetadata(params(locale), '/sobre', { key: 'about' })
      const image = {
        url: `${base}/${locale}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: (locale === 'pt' ? pt : en).Seo.Og.Alt,
        type: 'image/png',
      }
      expect(metadata.openGraph).toHaveProperty('images', [image])
      expect(metadata.twitter).toHaveProperty('images', [image])
    },
  )

  it('o post não declara imagem: vale o opengraph-image do próprio segmento', async () => {
    const metadata = await localizedMetadata(
      params('pt'),
      '/journal/x',
      { key: 'post', title: 'x' },
      {
        description: 'x',
        article: { publishedTime: '2026-01-01', authors: ['Paulo Campos'] },
      },
    )
    expect(metadata.openGraph).not.toHaveProperty('images')
    expect(metadata.twitter).not.toHaveProperty('images')
  })

  it('o hreflang do português é pt-BR, com en e x-default', async () => {
    const metadata = await localizedMetadata(params('en'), '/sobre', { key: 'about' })
    expect(metadata.alternates?.languages).toEqual({
      'pt-BR': `${base}/pt/sobre`,
      en: `${base}/en/sobre`,
      'x-default': `${base}/en/sobre`,
    })
  })

  it.each(['pt', 'en'] as const)(
    'em %s, aponta o RSS do Journal do mesmo idioma',
    async (locale) => {
      const metadata = await localizedMetadata(params(locale), '/contato', { key: 'contact' })
      expect(metadata.alternates?.types).toEqual({
        'application/rss+xml': [
          {
            url: `${base}/${locale}/journal/feed.xml`,
            title: locale === 'pt' ? 'Conteúdo · Paulo Campos' : 'Journal · Paulo Campos',
          },
        ],
      })
    },
  )
})

describe('metadata do post', () => {
  const page = () => import('@/app/[locale]/journal/[slug]/page')

  it.each(['pt', 'en'] as const)('em %s, é um artigo com data e resumo do post', async (locale) => {
    const slug = getPostSlugs()[0]
    const post = await getPost(locale, slug)
    const metadata = await (await page()).generateMetadata({
      params: Promise.resolve({ locale, slug }),
    })
    expect(metadata.description).toBe(post?.summary)
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      url: `${base}/${locale}/journal/${slug}`,
      description: post?.summary,
      publishedTime: post?.date,
      authors: ['Paulo Campos'],
      locale: locale === 'pt' ? 'pt_BR' : 'en_US',
    })
    expect(metadata.twitter).toMatchObject({ description: post?.summary })
  })

  it.each(['pt', 'en'] as const)(
    'em %s, aponta a versão em markdown e mantém o RSS',
    async (locale) => {
      const slug = getPostSlugs()[0]
      const metadata = await (await page()).generateMetadata({
        params: Promise.resolve({ locale, slug }),
      })
      expect(metadata.alternates?.types).toMatchObject({
        'text/markdown': [{ url: `${base}/${locale}/journal/${slug}.md` }],
        'application/rss+xml': [{ url: `${base}/${locale}/journal/feed.xml` }],
      })
    },
  )
})

describe('layout', () => {
  it('não traz descrição nem imagem fixas e usa a URL do site como base', async () => {
    const { metadata } = await import('@/app/[locale]/layout')
    expect(metadata.openGraph).toBeUndefined()
    expect(metadata.twitter).toBeUndefined()
    expect(metadata.description).toBeUndefined()
    expect(metadata.metadataBase).toEqual(new URL(siteUrl))
  }, 30_000)
})
