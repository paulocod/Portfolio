import { describe, expect, it } from 'vitest'
import robots from '../app/robots'
import sitemap from '../app/sitemap'
import { getCaseSlugs } from '../content/projects'
import { createJournal } from '../journal/posts'
import { siteUrl } from '../utils/siteUrl'
import { notAfterToday } from './notAfterToday'
import { buildSitemap } from './sitemap'

const SITE = 'https://exemplo.dev'
const fixture = createJournal('src/journal/fixtures/ok')

describe('buildSitemap', () => {
  const entries = buildSitemap(SITE, ['caso-a'], fixture.getPosts('pt'))
  const urls = entries.map((entry) => entry.url)

  it('lista as páginas fixas, os casos e os posts nos dois idiomas', () => {
    for (const path of ['', '/sobre', '/projetos', '/experiencia', '/contato', '/journal']) {
      expect(urls).toContain(`${SITE}/pt${path}`)
      expect(urls).toContain(`${SITE}/en${path}`)
    }
    expect(urls).toContain(`${SITE}/pt/projetos/caso-a`)
    expect(urls).toContain(`${SITE}/en/journal/primeiro`)
    expect(urls).toContain(`${SITE}/pt/journal/video`)
  })

  it('rascunho não entra', () => {
    expect(urls.some((url) => url.includes('rascunho'))).toBe(false)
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

describe('sitemap.xml e robots.txt do site', () => {
  it('o sitemap usa a URL do site, os casos e os posts publicados', () => {
    const urls = sitemap().map((entry) => entry.url)
    const base = siteUrl.replace(/\/+$/, '')
    for (const slug of getCaseSlugs()) expect(urls).toContain(`${base}/en/projetos/${slug}`)
    expect(urls.every((url) => url.startsWith(`${base}/`))).toBe(true)
    expect(urls).not.toContain(`${base}/pt/nao-encontrada`)
  })

  it('o robots libera o site e aponta o sitemap na URL do site', () => {
    const rules = robots()
    expect(rules.sitemap).toBe(`${siteUrl.replace(/\/+$/, '')}/sitemap.xml`)
    expect(rules.rules).toContainEqual(expect.objectContaining({ userAgent: '*', allow: '/' }))
  })
})
