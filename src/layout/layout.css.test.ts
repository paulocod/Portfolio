import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readTokens } from '../styles/parseTokens'

const css = readFileSync('src/layout/layout.css', 'utf8')

const bodiesOf = (selector: string): string =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, rawSelector]) => rawSelector.replace(/\s+/g, ' ').trim() === selector)
    .map(([, , body]) => body)
    .join('\n')

describe('container e grade', () => {
  it('o conteúdo tem no máximo 1280 px e fica centralizado', () => {
    const body = bodiesOf('.page-container')
    expect(body).toContain('1280px')
    expect(body).toMatch(/margin-inline:\s*auto/)
  })

  it.each([
    ['16px', 'base'],
    ['32px', '768'],
    ['48px', '1024'],
    ['80px', '1440'],
  ])('a margem lateral de %s existe (%s)', (margin) => {
    expect(css).toMatch(new RegExp(`--page-margin:\\s*${margin}`))
  })

  it.each([
    ['4', '16px'],
    ['8', '24px'],
    ['12', '24px'],
  ])('a grade tem %s colunas com gutter de %s', (columns, gutter) => {
    expect(css).toMatch(new RegExp(`repeat\\(${columns},\\s*minmax\\(0,\\s*1fr\\)\\)`))
    expect(css).toMatch(new RegExp(`column-gap:\\s*${gutter}`))
  })

  it('só consulta os breakpoints definidos nos tokens', () => {
    const { base } = readTokens()
    const allowed = new Set(
      ['bp-tablet', 'bp-laptop', 'bp-desktop'].map((name) => Number.parseInt(base[name], 10)),
    )
    const used = [...css.matchAll(/\(min-width:\s*(\d+)px\)/g)].map((match) => Number(match[1]))
    expect(used.length).toBeGreaterThan(0)
    for (const width of used) expect(allowed.has(width), `${width}px`).toBe(true)
  })
})

describe('nomes de classe', () => {
  it('não reaproveita o nome container, que é utilidade do Tailwind e define o próprio max-width', () => {
    expect(css).not.toMatch(/\.container(?![-\w])/)
  })
})

describe('espaço antes dos ícones de seta', () => {
  it.each(['.site-cta', '.site-footer__link'])(
    '%s separa o texto da seta com gap, porque o espaço final de um item flex colapsa',
    (selector) => {
      expect(bodiesOf(selector)).toMatch(/\bgap:/)
    },
  )
})

describe('fonte do corpo', () => {
  it.each(['.site-header', '.site-footer'])(
    '%s usa a fonte de corpo dos tokens, e não a do site antigo',
    (selector) => {
      expect(bodiesOf(selector)).toContain('font-family: var(--font-body)')
    },
  )
})

describe('alvos de toque de pelo menos 44 px', () => {
  it.each([
    '.site-logo',
    '.site-nav__link',
    '.site-cta',
    '.lang-switch__link',
    '.site-footer__link',
    '.site-skip-link',
  ])('%s', (selector) => {
    expect(bodiesOf(selector)).toMatch(/min-height:\s*44px/)
  })

  it('a barra superior comporta os alvos de 44 px', () => {
    expect(bodiesOf('.site-header__top-inner')).toMatch(/min-height:\s*48px/)
  })
})

describe('skip link', () => {
  it('fica fora da tela até receber foco, e aparece com o foco', () => {
    expect(bodiesOf('.site-skip-link')).toMatch(/transform:\s*translateY\(-\d+%\)/)
    expect(bodiesOf('.site-skip-link:focus')).toMatch(/transform:\s*translateY\(0\)/)
  })

  it('tem foco visível com a cor do token', () => {
    expect(bodiesOf('.site-skip-link:focus')).toContain('var(--focus)')
  })
})

describe('estados', () => {
  it('o link ativo do menu e o idioma ativo têm estilo próprio', () => {
    expect(css).toMatch(/\.site-nav__link\[aria-current=["']page["']\]/)
    expect(css).toMatch(/\.lang-switch__link\[aria-current=["']true["']\]/)
    expect(css).toMatch(/\.site-cta\[aria-current=["']page["']\]/)
  })

  it('todo elemento interativo tem foco visível com o token de foco', () => {
    expect(css).toMatch(/:focus-visible[^{]*\{[^}]*var\(--focus\)/)
  })

  it('desliga movimento com prefers-reduced-motion', () => {
    expect(css).toContain('prefers-reduced-motion: reduce')
  })
})

describe('só tokens', () => {
  it('não há cor literal nem família de fonte literal', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    expect(css).not.toMatch(/font-family\s*:(?!\s*var\()/)
  })
})
