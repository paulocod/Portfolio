import { readFileSync } from 'node:fs'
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

describe('componente', () => {
  const source = readFileSync('src/components/layout/LanguageSwitch.tsx', 'utf8')

  it('usa a função de troca, com query e hash da página', () => {
    expect(source).toContain('switchLocalePath(')
    expect(source).toContain('window.location.search')
    expect(source).toContain('window.location.hash')
  })

  it('troca por navegação completa, porque o roteador do Next duplica o hash na segunda navegação', () => {
    expect(source).toContain('window.location.assign(')
    expect(source).not.toContain('router.push')
    expect(source).not.toContain('useRouter')
  })

  it('monta o destino a partir da URL real do navegador', () => {
    expect(source).toContain('window.location.pathname')
  })

  it("não decide o idioma por startsWith('/pt')", () => {
    expect(source).not.toContain("startsWith('/pt')")
  })
})
