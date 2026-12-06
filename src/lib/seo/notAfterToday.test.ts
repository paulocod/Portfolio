import { describe, expect, it } from 'vitest'
import { createJournal } from '@/features/journal/lib/posts'
import { postJsonLd } from './jsonLd'
import { notAfterToday } from './notAfterToday'
import { buildSitemap } from './sitemap'

const TODAY = new Date('2026-11-04T15:00:00Z')

describe('notAfterToday', () => {
  it('mantém data passada ou de hoje e troca data futura por hoje', () => {
    expect(notAfterToday('2026-11-03', TODAY)).toBe('2026-11-03')
    expect(notAfterToday('2026-11-04', TODAY)).toBe('2026-11-04')
    expect(notAfterToday('2026-12-10', TODAY)).toBe('2026-11-04')
  })
})

describe('data futura não sai no sitemap nem no JSON-LD', () => {
  const posts = createJournal('src/features/journal/fixtures/ok').getPosts('pt')
  const future = { ...posts[0], date: '2027-01-01' }

  it('o lastmod do sitemap fica em hoje e o post continua na lista', () => {
    const entries = buildSitemap('https://exemplo.dev', [], [future], TODAY)
    const entry = entries.find((item) => item.url.endsWith(`/pt/journal/${future.slug}`))
    expect(entry?.lastModified).toBe('2026-11-04')
  })

  it('datePublished e uploadDate ficam em hoje', () => {
    const article = postJsonLd('pt', { ...future, type: 'article', video: undefined }, TODAY)
    expect(article.datePublished).toBe('2026-11-04')
    const video = posts.find((post) => post.type === 'video')
    if (!video) throw new Error('fixture sem vídeo')
    const data = postJsonLd('pt', { ...video, date: '2027-01-01' }, TODAY)
    expect(data).toMatchObject({ datePublished: '2026-11-04', uploadDate: '2026-11-04' })
  })
})
