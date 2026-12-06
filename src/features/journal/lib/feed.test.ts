import { describe, expect, it } from 'vitest'
import { siteUrl } from '@/lib/utils/siteUrl'
import { buildFeed, FEED_LIMIT } from './feed'
import { getPosts } from './posts'

const SITE = 'https://exemplo.dev'

describe('RSS do Journal', () => {
  const xml = buildFeed('pt', getPosts('pt'), SITE)

  it('é RSS 2.0 do idioma, com título, link do Journal e link do próprio feed', () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">')
    expect(xml).toContain('<title>Conteúdo · Paulo Campos</title>')
    expect(buildFeed('en', getPosts('en'), SITE)).toContain('<title>Journal · Paulo Campos</title>')
    expect(xml).toContain(`<link>${SITE}/pt/journal</link>`)
    expect(xml).toContain('<language>pt-BR</language>')
    expect(xml).toContain(
      `<atom:link href="${SITE}/pt/journal/feed.xml" rel="self" type="application/rss+xml"/>`,
    )
  })

  it('um item por post publicado, com link absoluto, guid, data e resumo', () => {
    const posts = getPosts('pt')
    expect(xml.match(/<item>/g)).toHaveLength(posts.length)
    const [first] = posts
    expect(xml).toContain(`<link>${SITE}/pt/journal/${first.slug}</link>`)
    expect(xml).toContain(`<guid isPermaLink="true">${SITE}/pt/journal/${first.slug}</guid>`)
    expect(xml).toContain(`<pubDate>${new Date(`${first.date}T00:00:00Z`).toUTCString()}</pubDate>`)
  })

  it('escapa texto do conteúdo', () => {
    const [post] = getPosts('en')
    const tricky = buildFeed('en', [{ ...post, title: 'A & B <c>' }], SITE)
    expect(tricky).toContain('<title>A &amp; B &lt;c&gt;</title>')
    expect(tricky).toContain('<language>en</language>')
  })

  it('o GET da rota responde RSS do idioma, com um item por post, e é estático por idioma', async () => {
    const route = await import('@/app/[locale]/journal/feed.xml/route')
    expect(route.dynamic).toBe('force-static')
    expect(route.generateStaticParams()).toHaveLength(2)
    expect(route.generateStaticParams()).toEqual(
      expect.arrayContaining([{ locale: 'pt' }, { locale: 'en' }]),
    )
    for (const locale of ['pt', 'en'] as const) {
      const response = await route.GET(new Request('http://x'), {
        params: Promise.resolve({ locale }),
      })
      expect(response.status).toBe(200)
      expect(response.headers.get('Content-Type')).toBe('application/rss+xml; charset=utf-8')
      const body = await response.text()
      expect(body.match(/<item>/g)).toHaveLength(getPosts(locale).length)
      expect(body).toContain(`/${locale}/journal/${getPosts(locale)[0].slug}</link>`)
      expect(body).toBe(buildFeed(locale, getPosts(locale), siteUrl))
    }
    const missing = await route.GET(new Request('http://x'), {
      params: Promise.resolve({ locale: 'xx' }),
    })
    expect(missing.status).toBe(404)
  })
})

describe('limite do RSS do Journal', () => {
  const many = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      ...getPosts('pt')[0],
      slug: `post-${index}`,
      date: `2026-12-${String(30 - (index % 28)).padStart(2, '0')}`,
    }))

  it('o limite são 20 posts', () => {
    expect(FEED_LIMIT).toBe(20)
  })

  it('com mais posts que o limite, o feed leva só os mais recentes, na ordem recebida', () => {
    const posts = many(FEED_LIMIT + 5)
    const xml = buildFeed('pt', posts, SITE)
    expect(xml.match(/<item>/g)).toHaveLength(FEED_LIMIT)
    expect(xml).toContain(`/pt/journal/${posts[FEED_LIMIT - 1].slug}</link>`)
    expect(xml).not.toContain(`/pt/journal/${posts[FEED_LIMIT].slug}</link>`)
  })

  it('com exatamente o limite, nenhum post é cortado', () => {
    expect(buildFeed('pt', many(FEED_LIMIT), SITE).match(/<item>/g)).toHaveLength(FEED_LIMIT)
  })

  it('a data da última construção é a do primeiro post, que é o mais recente', () => {
    const posts = many(FEED_LIMIT + 5)
    const first = new Date(`${posts[0].date}T00:00:00Z`).toUTCString()
    expect(buildFeed('pt', posts, SITE)).toContain(`<lastBuildDate>${first}</lastBuildDate>`)
  })
})
