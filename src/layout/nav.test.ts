import { describe, expect, it } from 'vitest'
import {
  ctaItem,
  homeItem,
  isActive,
  localizedHref,
  mainItems,
  navItems,
  pathWithoutLocale,
} from './nav'

describe('itens de navegação', () => {
  it('são cinco: quatro no menu e o contato como CTA, na ordem do design', () => {
    expect(navItems).toHaveLength(5)
    expect(mainItems.map((item) => item.key)).toEqual([
      'about',
      'projects',
      'experience',
      'journal',
    ])
    expect(ctaItem.key).toBe('contact')
    expect(navItems.at(-1)).toBe(ctaItem)
  })

  it('têm a numeração do design, de 02 a 06', () => {
    expect(navItems.map((item) => item.number)).toEqual(['02', '03', '04', '05', '06'])
  })

  it('o quinto item é o Journal, em /journal', () => {
    expect(mainItems.at(-1)).toEqual({ key: 'journal', href: '/journal', number: '05' })
  })

  it('cada um tem um caminho próprio que começa com barra', () => {
    const hrefs = navItems.map((item) => item.href)
    expect(new Set(hrefs).size).toBe(hrefs.length)
    for (const href of hrefs) expect(href).toMatch(/^\/[a-z]+$/)
  })
})

describe('item da home', () => {
  it('é o 01, em /, e fica fora da lista do rodapé', () => {
    expect(homeItem).toEqual({ key: 'home', href: '/', number: '01' })
    expect(navItems).not.toContain(homeItem)
  })

  it('só fica ativo na home do idioma', () => {
    expect(isActive('/pt', homeItem.href)).toBe(true)
    expect(isActive('/en/', homeItem.href)).toBe(true)
    expect(isActive('/pt/sobre', homeItem.href)).toBe(false)
  })

  it('o endereço localizado é o idioma sem barra no fim', () => {
    expect(localizedHref('pt', homeItem.href)).toBe('/pt')
    expect(localizedHref('en', homeItem.href)).toBe('/en')
  })
})

describe('pathWithoutLocale', () => {
  it.each([
    ['/pt/sobre', '/sobre'],
    ['/en/projetos/caso-1', '/projetos/caso-1'],
    ['/pt', '/'],
    ['/en/', '/'],
    ['/sobre', '/sobre'],
  ])('%s -> %s', (pathname, expected) => {
    expect(pathWithoutLocale(pathname)).toBe(expected)
  })
})

describe('isActive', () => {
  it.each([
    ['/pt/sobre', '/sobre', true],
    ['/en/sobre', '/sobre', true],
    ['/pt/projetos', '/projetos', true],
    ['/pt/projetos/caso-1', '/projetos', true],
    ['/pt/sobrex', '/sobre', false],
    ['/pt/projetos', '/sobre', false],
    ['/pt', '/sobre', false],
    ['/en', '/projetos', false],
  ])('%s em %s é %s', (pathname, href, expected) => {
    expect(isActive(pathname, href)).toBe(expected)
  })
})

describe('localizedHref', () => {
  it('prefixa o idioma', () => {
    expect(localizedHref('pt', '/sobre')).toBe('/pt/sobre')
    expect(localizedHref('en', '/contato')).toBe('/en/contato')
  })
})
