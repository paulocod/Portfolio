import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readTokens } from '../styles/parseTokens'

const css = readFileSync('src/layout/layout.css', 'utf8')

const bodiesOf = (selector: string): string =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, rawSelector]) => rawSelector.replace(/\s+/g, ' ').trim() === selector)
    .map(([, , body]) => body)
    .join('\n')

const rulesAt = (selector: string, width: number): string[] => {
  const rules: { min: number; body: string }[] = []
  for (const [, rawSelector, body] of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    if (rawSelector.replace(/\s+/g, ' ').trim() !== selector) continue
    const before = css.slice(0, css.indexOf(`${rawSelector}{${body}}`))
    const medias = [...before.matchAll(/@media \(min-width:\s*(\d+)px\)\s*\{/g)]
    const last = medias.at(-1)
    const opened = last ? before.slice((last.index ?? 0) + last[0].length) : ''
    const nested = last && (opened.match(/\{/g)?.length ?? 0) === (opened.match(/\}/g)?.length ?? 0)
    rules.push({ min: nested && last ? Number(last[1]) : 0, body })
  }
  return rules
    .filter((rule) => rule.min <= width)
    .sort((x, y) => x.min - y.min)
    .map((rule) => rule.body)
}

const cascade = (selector: string, property: string, width: number): string | undefined => {
  let value: string | undefined
  for (const body of rulesAt(selector, width)) {
    const found = new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`).exec(body)
    if (found) value = found[1].trim()
  }
  return value
}

describe('container e grade', () => {
  it('o conteúdo tem no máximo 1280 px e fica centralizado', () => {
    const body = bodiesOf('.page-container')
    expect(body).toContain('1280px')
    expect(body).toMatch(/margin-inline:\s*auto/)
  })

  it.each([
    [0, '16px', '16px', 4],
    [768, '32px', '24px', 8],
    [1024, '48px', '24px', 12],
    [1440, '80px', '24px', 12],
  ])('a partir de %s px: margem %s, gutter %s e %s colunas', (width, margin, gutter, columns) => {
    const margins = cascade(':root', '--page-margin', width)
    const gutters = cascade(':root', '--grid-gutter', width)
    const grid = cascade('.grid-12', 'grid-template-columns', width)
    const gap = cascade('.grid-12', 'column-gap', width)
    expect(margins).toBe(margin)
    expect(gutters).toBe(gutter)
    expect(grid).toBe(`repeat(${columns}, minmax(0, 1fr))`)
    expect(gap).toBe(gutter)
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

describe('botão de voltar ao topo', () => {
  const body = bodiesOf('.scroll-top')

  it('segue o CTA: fundo accent, texto on-accent, borda e sombra do sistema', () => {
    expect(body).toContain('background: var(--accent)')
    expect(body).toContain('color: var(--on-accent)')
    expect(body).toMatch(/border:\s*2px solid var\(--bg\)/)
    expect(body).toMatch(/box-shadow:\s*4px 4px 0 var\(--text\)/)
  })

  it('tem alvo de pelo menos 44 px e fica fixo no canto', () => {
    expect(body).toMatch(/min-width:\s*44px/)
    expect(body).toMatch(/min-height:\s*44px/)
    expect(body).toContain('position: fixed')
  })

  it('escondido não é focável nem clicável', () => {
    const hidden = bodiesOf('.scroll-top[data-visible="false"]')
    expect(hidden).toContain('visibility: hidden')
    expect(hidden).toContain('opacity: 0')
    expect(hidden).toContain('pointer-events: none')
  })

  it('o rodapé reserva espaço na base para o botão não cobrir a faixa final', () => {
    const footer = bodiesOf('.site-footer__bottom')
    const reserved = /padding-bottom:\s*var\(--space-(\d+)\)/.exec(footer)
    const bottom = /bottom:\s*var\(--space-(\d+)\)/.exec(body)
    expect(reserved).not.toBeNull()
    const { base } = readTokens()
    const px = (token: string | undefined) => Number.parseInt(base[`space-${token}`] ?? '0', 10)
    expect(px(reserved?.[1])).toBeGreaterThanOrEqual(px(bottom?.[1]) + 44)
  })

  it('tem foco visível pelo token e respeita reduzir movimento', () => {
    expect(css).toMatch(/\.scroll-top:focus-visible[^{]*\{[^}]*3px solid var\(--focus\)/)
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toContain('.scroll-top')
  })
})

describe('cursor', () => {
  const ring = bodiesOf('.cursor')
  const size = (selector: string) => {
    const body = bodiesOf(selector)
    return [/width:\s*(\d+)px/.exec(body)?.[1], /height:\s*(\d+)px/.exec(body)?.[1]]
  }

  it('o anel é de 24 px, o link cresce 1,5 vez e o view vira 64 px', () => {
    expect(size('.cursor')).toEqual(['24', '24'])
    expect(size('.cursor[data-mode="link"]')).toEqual(['36', '36'])
    expect(size('.cursor[data-mode="view"]')).toEqual(['64', '64'])
  })

  it('segue o ponteiro com atraso de 120 ms e ease-out', () => {
    expect(ring).toMatch(/transform\s+120ms ease-out/)
  })

  it('não captura o ponteiro e fica acima de tudo, inclusive do botão de subir', () => {
    expect(ring).toContain('pointer-events: none')
    const z = Number(/z-index:\s*(\d+)/.exec(ring)?.[1])
    const top = Number(/z-index:\s*(\d+)/.exec(bodiesOf('.scroll-top'))?.[1])
    expect(z).toBeGreaterThan(top)
  })

  it('usa só tokens: anel na cor do texto e disco accent com rótulo on-accent', () => {
    expect(ring).toContain('border: 2px solid var(--text)')
    const view = bodiesOf('.cursor[data-mode="view"]')
    expect(view).toContain('background: var(--accent)')
    expect(bodiesOf('.cursor__label')).toContain('color: var(--on-accent)')
  })

  it('escondido até o primeiro movimento', () => {
    expect(bodiesOf('.cursor[data-visible="false"]')).toContain('opacity: 0')
  })

  it('o rótulo só aparece no modo view', () => {
    expect(bodiesOf('.cursor__label')).toContain('opacity: 0')
    expect(bodiesOf('.cursor[data-mode="view"] .cursor__label')).toContain('opacity: 1')
  })
})

describe('cortina de página', () => {
  const curtain = bodiesOf('.page-curtain')

  it('cobre a tela inteira com o laranja do token, acima do conteúdo e abaixo do cursor', () => {
    expect(curtain).toContain('position: fixed')
    expect(curtain).toContain('inset: 0')
    expect(curtain).toContain('background: var(--accent)')
    const z = Number(/z-index:\s*(\d+)/.exec(curtain)?.[1])
    const scrollTop = Number(/z-index:\s*(\d+)/.exec(bodiesOf('.scroll-top'))?.[1])
    const cursor = Number(/z-index:\s*(\d+)/.exec(bodiesOf('.cursor'))?.[1])
    expect(z).toBeGreaterThan(scrollTop)
    expect(z).toBeLessThan(cursor)
  })

  it('começa escondida e sem capturar o ponteiro', () => {
    expect(curtain).toContain('visibility: hidden')
    expect(curtain).toContain('pointer-events: none')
  })
})
