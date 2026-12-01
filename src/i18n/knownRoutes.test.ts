import { readdirSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getCaseSlugs } from '../content/projects'
import { navItems } from '../layout/nav'
import { NOT_FOUND_SEGMENT, notFoundTarget } from './knownRoutes'

const slug = getCaseSlugs()[0]

describe('rotas que existem', () => {
  it.each([
    '/',
    '/pt',
    '/en',
    '/pt/',
    '/en/sobre',
    '/pt/projetos',
    '/pt/experiencia',
    '/en/lab',
    '/pt/contato',
    '/pt/contato/',
    `/pt/projetos/${slug}`,
    `/en/projetos/${slug}/`,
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
      .map((segment) => (segment.startsWith('[') ? slug : segment))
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

  const PENDING_PAGES = ['journal']

  it('cada item do menu tem a pasta correspondente, menos os que ainda não têm página', () => {
    const folders = readdirSync(root)
    for (const item of navItems) {
      const folder = item.href.slice(1)
      if (PENDING_PAGES.includes(folder)) continue
      expect(folders, item.href).toContain(folder)
    }
  })

  it.each(PENDING_PAGES)(
    'a página %s ainda não existe; quando a #127 criar a pasta, tire-a da exceção do teste "cada item do menu tem a pasta correspondente"',
    (folder) => {
      expect(readdirSync(root)).not.toContain(folder)
    },
  )

  it('a tabela de rotas não depende do menu: /lab segue existindo fora dele', () => {
    expect(navItems.map((item) => item.href)).not.toContain('/lab')
    expect(notFoundTarget('/pt/lab')).toBeNull()
  })

  it('cada rota da tabela tem a pasta em app/[locale], inclusive as que ficam fora do menu', () => {
    const source = readFileSync('src/i18n/knownRoutes.ts', 'utf8')
    const list = /const topLevel = new Set\(\[([^\]]*)\]\)/.exec(source)?.[1] ?? ''
    const entries = [...list.matchAll(/'([^']+)'/g)].map(([, name]) => name)
    expect(entries).toContain('lab')
    const folders = readdirSync(root)
    for (const entry of entries) expect(folders, entry).toContain(entry)
  })

  it('não existe catch-all: a 404 é decidida antes, no proxy', () => {
    expect(readdirSync(root)).not.toContain('[...rest]')
  })
})
