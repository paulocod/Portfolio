import { readdirSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CASE_SLUGS } from '../case/caseData'
import { navItems } from '../layout/nav'
import { NOT_FOUND_SEGMENT, notFoundTarget } from './knownRoutes'

const slug = CASE_SLUGS[0]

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

describe('a tabela de rotas acompanha as pastas de app/[locale]', () => {
  const root = 'src/app/[locale]'
  const folders = readdirSync(root).filter((name) => statSync(`${root}/${name}`).isDirectory())

  it('cada pasta de página está no menu, é a de caso ou é a da 404', () => {
    const hrefs = navItems.map((item) => item.href.slice(1))
    for (const folder of folders) {
      const known = hrefs.includes(folder) || folder === NOT_FOUND_SEGMENT
      expect(known, `a pasta ${folder} não está na tabela de rotas`).toBe(true)
    }
  })

  it('cada item do menu tem a pasta correspondente', () => {
    for (const item of navItems) {
      expect(folders).toContain(item.href.slice(1))
    }
  })

  it('não existe catch-all: a 404 é decidida antes, no proxy', () => {
    expect(folders).not.toContain('[...rest]')
  })
})
