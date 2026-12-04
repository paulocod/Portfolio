import { readdirSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { publishedJournalSlugs } from '../../../journal.config.ts'
import { navItems } from '../../components/layout/nav'
import { getPostSlugs } from '../../features/journal/posts'
import { getCaseSlugs } from '../content/projects'
import { NOT_FOUND_SEGMENT, notFoundTarget } from './knownRoutes'

const slug = getCaseSlugs()[0]

const post = getPostSlugs()[0]

describe('rotas que existem', () => {
  it.each([
    '/',
    '/pt',
    '/en',
    '/pt/',
    '/en/sobre',
    '/pt/projetos',
    '/pt/experiencia',
    '/en/journal',
    '/pt/contato',
    '/pt/contato/',
    `/pt/projetos/${slug}`,
    `/en/projetos/${slug}/`,
    '/pt/journal',
    `/pt/journal/${post}`,
    `/en/journal/${post}/`,
    '/pt/journal/feed.xml',
    '/en/journal/feed.xml',
    '/pt/opengraph-image',
    '/en/opengraph-image',
    `/pt/journal/${post}/opengraph-image`,
    `/en/journal/${post}/opengraph-image`,
  ])('%s segue para a página', (pathname) => {
    expect(notFoundTarget(pathname)).toBeNull()
  })
})

describe('rotas sem idioma válido mostram a 404 no idioma padrão', () => {
  it.each(['/xx', '/projetos', '/sobre', '/PT', '/pt-BR/sobre', '/xx/yy/zz'])('%s', (pathname) => {
    expect(notFoundTarget(pathname)).toBe(`/en/${NOT_FOUND_SEGMENT}`)
  })
})

describe('rotas inexistentes com idioma válido mostram a 404 no idioma da URL', () => {
  it.each([
    ['/pt/xx', 'pt'],
    ['/en/zz/yy', 'en'],
    ['/pt/sobre/extra', 'pt'],
    ['/pt/projetos/inexistente', 'pt'],
    [`/en/projetos/${slug}/extra`, 'en'],
    ['/pt/projetos/a/b', 'pt'],
    ['/pt/journal/nao-existe', 'pt'],
    [`/en/journal/${post}/extra`, 'en'],
    ['/en/journal/feed.json', 'en'],
    ['/pt/sobre/opengraph-image', 'pt'],
    ['/pt/journal/nao-existe/opengraph-image', 'pt'],
    [`/en/journal/${post}/opengraph-image/extra`, 'en'],
  ])('%s', (pathname, locale) => {
    expect(notFoundTarget(pathname)).toBe(`/${locale}/${NOT_FOUND_SEGMENT}`)
  })

  it('a própria página de 404 não é uma rota que existe: o endereço dela também dá 404', () => {
    expect(notFoundTarget(`/pt/${NOT_FOUND_SEGMENT}`)).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
  })
})

describe('a tabela de rotas acompanha as páginas de app/[locale]', () => {
  const root = 'src/app/[locale]'

  const pagesUnder = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = `${dir}/${name}`
      if (statSync(path).isDirectory()) return pagesUnder(path)
      return name === 'page.tsx' ? [dir.slice(root.length)] : []
    })

  const concrete = (route: string) =>
    route
      .split('/')
      .map((segment, index, all) =>
        segment.startsWith('[') ? (all[index - 1] === 'journal' ? post : slug) : segment,
      )
      .join('/')

  const pages = pagesUnder(root)

  it('encontra as páginas do app', () => {
    expect(pages).toContain('')
    expect(pages).toContain('/projetos/[slug]')
  })

  it('o proxy reconhece toda página, inclusive as aninhadas e as dinâmicas', () => {
    for (const page of pages) {
      const url = `/en${concrete(page)}`
      const expected = page === `/${NOT_FOUND_SEGMENT}` ? url : null
      expect(notFoundTarget(url), `a página ${page} não está na tabela de rotas`).toBe(expected)
    }
  })

  it('cada item do menu tem a pasta correspondente', () => {
    const folders = readdirSync(root)
    for (const item of navItems) expect(folders, item.href).toContain(item.href.slice(1))
  })

  it('o Lab saiu da tabela: /lab cai na 404', () => {
    expect(notFoundTarget('/pt/lab')).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
  })

  it('cada rota da tabela tem a pasta em app/[locale], inclusive as que ficam fora do menu', () => {
    const source = readFileSync('src/lib/i18n/knownRoutes.ts', 'utf8')
    const list = /const topLevel = new Set\(\[([^\]]*)\]\)/.exec(source)?.[1] ?? ''
    const entries = [...list.matchAll(/'([^']+)'/g)].map(([, name]) => name)
    expect(entries).toContain('journal')
    const folders = readdirSync(root)
    for (const entry of entries) expect(folders, entry).toContain(entry)
  })

  it('não existe catch-all: a 404 é decidida antes, no proxy', () => {
    expect(readdirSync(root)).not.toContain('[...rest]')
  })
})

describe('imagem de compartilhamento do Journal', () => {
  it('o slug que não existe dá 404 e o publicado passa', () => {
    vi.stubEnv('JOURNAL_SLUGS', publishedJournalSlugs('src/features/journal/fixtures/ok').join(','))
    expect(notFoundTarget('/pt/journal/nao-existe/opengraph-image')).toBe(
      `/pt/${NOT_FOUND_SEGMENT}`,
    )
    expect(notFoundTarget('/pt/journal/nao-existe')).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
    expect(notFoundTarget('/en/journal/primeiro/opengraph-image')).toBeNull()
    vi.unstubAllEnvs()
  })
})
