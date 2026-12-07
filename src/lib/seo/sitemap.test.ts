import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { createJournal } from '@/features/journal/lib/posts'
import { siteUrl } from '@/lib/utils/siteUrl'
import { notAfterToday } from './notAfterToday'
import { buildSitemap } from './sitemap'

const SITE = 'https://exemplo.dev'
const fixture = createJournal('src/features/journal/fixtures/ok')

describe('buildSitemap', () => {
  const entries = buildSitemap(SITE, fixture.getPosts('pt'))
  const urls = entries.map((entry) => entry.url)

  it('lista as páginas fixas e os posts nos dois idiomas, sem página de projeto', () => {
    for (const path of [
      '',
      '/sobre',
      '/projetos',
      '/experiencia',
      '/contato',
      '/journal',
      '/ai-policy',
    ]) {
      expect(urls).toContain(`${SITE}/pt${path}`)
      expect(urls).toContain(`${SITE}/en${path}`)
    }
    expect(urls.filter((url) => /\/projetos\/./.test(url))).toEqual([])
    expect(urls).toContain(`${SITE}/en/journal/primeiro`)
    expect(urls).toContain(`${SITE}/pt/journal/video`)
  })

  it('cada entrada traz os alternates pt-BR, en e x-default', () => {
    const entry = entries.find((item) => item.url === `${SITE}/pt/sobre`)
    expect(entry?.alternates?.languages).toEqual({
      'pt-BR': `${SITE}/pt/sobre`,
      en: `${SITE}/en/sobre`,
      'x-default': `${SITE}/en/sobre`,
    })
  })

  it('o post leva a data dele como última modificação, limitada a hoje', () => {
    const post = fixture.getPosts('pt').find((item) => item.slug === 'primeiro')
    const entry = entries.find((item) => item.url === `${SITE}/pt/journal/primeiro`)
    expect(entry?.lastModified).toBe(notAfterToday(post?.date ?? ''))
  })
})

describe('última modificação dos posts no sitemap', () => {
  const TODAY = new Date('2026-12-10T12:00:00Z')
  const [first] = fixture.getPosts('pt')
  const lastModified = (post: typeof first) =>
    buildSitemap(SITE, [post], TODAY).find((entry) =>
      entry.url.endsWith(`/pt/journal/${post.slug}`),
    )?.lastModified

  it('com updatedAt, vale a data da atualização', () => {
    expect(lastModified({ ...first, date: '2026-12-01', updatedAt: '2026-12-05' })).toBe(
      '2026-12-05',
    )
  })

  it('sem updatedAt, vale a data de publicação', () => {
    expect(lastModified({ ...first, date: '2026-12-01', updatedAt: undefined })).toBe('2026-12-01')
  })

  it('a atualização no futuro é limitada a hoje', () => {
    expect(lastModified({ ...first, date: '2026-12-01', updatedAt: '2027-05-01' })).toBe(
      '2026-12-10',
    )
  })
})

describe('sitemap.xml e robots.txt do site', () => {
  it('o sitemap usa a URL do site e os posts publicados, sem página de projeto', () => {
    const urls = sitemap().map((entry) => entry.url)
    const base = siteUrl.replace(/\/+$/, '')
    expect(urls).toContain(`${base}/en/projetos`)
    expect(urls.filter((url) => /\/projetos\/./.test(url))).toEqual([])
    expect(urls.every((url) => url.startsWith(`${base}/`))).toBe(true)
    expect(urls).not.toContain(`${base}/pt/nao-encontrada`)
  })

  it('o robots libera o site e aponta o sitemap na URL do site', () => {
    const rules = robots()
    expect(rules.sitemap).toBe(`${siteUrl.replace(/\/+$/, '')}/sitemap.xml`)
    expect(rules.rules).toContainEqual(expect.objectContaining({ userAgent: '*', allow: '/' }))
  })
})
