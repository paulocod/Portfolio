import { describe, expect, it } from 'vitest'
import { CASE_SLUGS } from '../case/caseData'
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
