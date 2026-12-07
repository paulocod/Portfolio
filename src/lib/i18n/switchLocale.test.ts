import { describe, expect, it } from 'vitest'
import { localeFromPathname, switchLocalePath } from './switchLocale'

describe('localeFromPathname', () => {
  it.each([
    ['/pt', 'pt'],
    ['/pt/projetos', 'pt'],
    ['/en', 'en'],
    ['/en/', 'en'],
    ['/', null],
    ['/ptx', null],
    ['/xx/pt', null],
    ['', null],
  ])('%s -> %s', (pathname, expected) => {
    expect(localeFromPathname(pathname)).toBe(expected)
  })
})

describe('switchLocalePath', () => {
  it.each([
    ['/pt', 'en', '/en'],
    ['/en', 'pt', '/pt'],
    ['/pt/projetos', 'en', '/en/projetos'],
    ['/en/projetos/caso-1', 'pt', '/pt/projetos/caso-1'],
    ['/pt/', 'en', '/en/'],
    ['/', 'pt', '/pt'],
    ['/ptx', 'en', '/en/ptx'],
  ] as const)('%s para %s dá %s', (pathname, target, expected) => {
    expect(switchLocalePath(pathname, target)).toBe(expected)
  })

  it('mantém a query e o hash', () => {
    expect(switchLocalePath('/pt/projetos', 'en', '?tag=api&page=2', '#topo')).toBe(
      '/en/projetos?tag=api&page=2#topo',
    )
  })

  it('trocar para o idioma em que já está não muda o caminho', () => {
    expect(switchLocalePath('/pt/sobre', 'pt')).toBe('/pt/sobre')
  })

  it('só troca o primeiro segmento, mesmo que o caminho repita o código', () => {
    expect(switchLocalePath('/pt/en/pt', 'en')).toBe('/en/en/pt')
  })
})
