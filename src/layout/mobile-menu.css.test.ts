import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/layout/mobile-menu.css', 'utf8')
const layout = readFileSync('src/layout/layout.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'
const MOBILE_ONLY = '@media (max-width: 1023.98px)'
const TALL = '@media (min-height: 790px)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'

const blockAfter = (source: string, query: string): string => {
  const start = source.indexOf(`${query} {`)
  if (start < 0) return ''
  let depth = 0
  for (let index = source.indexOf('{', start); index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    if (source[index] === '}') depth -= 1
    if (depth === 0) return source.slice(source.indexOf('{', start) + 1, index)
  }
  return ''
}

const bodyIn = (source: string, selector: string): string =>
  [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter(([, raw]) =>
      raw
        .split(',')
        .map((part) => part.replace(/\s+/g, ' ').trim())
        .includes(selector),
    )
    .map(([, , body]) => body)
    .join('\n')

const baseOf = (selector: string): string => {
  let rest = css
  for (const query of [DESKTOP, MOBILE_ONLY, REDUCED]) {
    const block = blockAfter(css, query)
    if (block) rest = rest.replace(block, '')
  }
  return bodyIn(rest, selector)
}

const desktop = (selector: string): string => bodyIn(blockAfter(css, DESKTOP), selector)
const mobile = (selector: string): string => bodyIn(blockAfter(css, MOBILE_ONLY), selector)

describe('cabeçalho no mobile', () => {
  it('abaixo de 1024 px a barra superior e o nav horizontal somem, e a barra tem 64 px com a borda', () => {
    expect(mobile('.site-header .site-header__top')).toContain('display: none')
    expect(mobile('.site-header .site-nav')).toContain('display: none')
    expect(mobile('.site-header .site-header__bar')).toMatch(/min-height:\s*62px/)
  })

  it('o logo do cabeçalho tem 17 px e um passo da escala entre a bolinha e o texto no mobile', () => {
    expect(mobile('.site-header .site-logo')).toContain('font-size: 1.0625rem')
    expect(mobile('.site-header .site-logo')).toContain('gap: var(--space-2)')
    expect(bodyIn(css, '.mobile-menu__bar .site-logo')).toContain('gap: var(--space-2)')
  })

  it('o ícone do botão tem 22 px e traço de 1,5 como no artboard', () => {
    expect(bodyIn(css, '.mobile-menu__opener .menu-toggle svg')).toMatch(/width:\s*22px/)
    expect(bodyIn(css, '.mobile-menu__opener .menu-toggle svg')).toMatch(/height:\s*22px/)
    expect(bodyIn(css, '.mobile-menu__opener .menu-toggle__bar')).toContain('stroke-width: 1.5')
  })

  it('o botão de abrir tem 44 px, borda de 2 px e sem sombra, como no artboard', () => {
    const button = bodyIn(css, '.mobile-menu__opener .menu-toggle')
    expect(button).toMatch(/width:\s*44px/)
    expect(button).toMatch(/height:\s*44px/)
    expect(button).toContain('box-shadow: none')
    expect(button).toContain('background: transparent')
  })

  it('no desktop o botão e o painel nunca aparecem', () => {
    expect(desktop('.mobile-menu')).toContain('display: none')
  })
})

describe('painel aberto', () => {
  it('cobre a janela toda, acima do conteúdo, e rola por dentro se faltar altura', () => {
    const panel = baseOf('.mobile-menu__panel')
    expect(panel).toContain('position: fixed')
    expect(panel).toMatch(/inset:\s*0/)
    expect(panel).toMatch(/z-index:\s*\d+/)
    expect(panel).toContain('display: flex')
    expect(panel).toContain('flex-direction: column')
    expect(panel).toContain('overflow-y: auto')
    expect(panel).toContain('background: var(--bg)')
    expect(panel).toContain('color: var(--text)')
  })

  it('o atributo hidden continua escondendo o painel', () => {
    expect(baseOf('.mobile-menu__panel[hidden]')).toContain('display: none')
  })

  it('o painel fica acima do botão de topo e abaixo da cortina de página e do cursor, lidos do layout.css', () => {
    const zOf = (selector: string) => Number(/z-index:\s*(\d+)/.exec(bodyIn(layout, selector))?.[1])
    const index = Number(/z-index:\s*(\d+)/.exec(baseOf('.mobile-menu__panel'))?.[1])
    expect(index).toBeGreaterThan(zOf('.scroll-top'))
    expect(index).toBeLessThan(zOf('.page-curtain'))
    expect(index).toBeLessThan(zOf('.cursor'))
  })

  it('a barra do painel tem 64 px, borda de 2 px e o botão de fechar de 44 px cheio', () => {
    expect(baseOf('.mobile-menu__bar')).toMatch(/height:\s*64px/)
    expect(baseOf('.mobile-menu__bar')).toMatch(
      /border-bottom:\s*var\(--bw\) solid var\(--divider\)/,
    )
    expect(bodyIn(css, '.mobile-menu__bar .site-logo')).toMatch(/min-height:\s*44px/)
    const close = baseOf('.mobile-menu__close')
    expect(close).toMatch(/width:\s*44px/)
    expect(close).toMatch(/height:\s*44px/)
    expect(close).toContain('background: var(--text)')
    expect(close).toContain('color: var(--bg)')
  })

  it('o fundo é pontilhado e o sol laranja fica atrás, só decoração', () => {
    expect(baseOf('.mobile-menu__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(baseOf('.mobile-menu__dots')).toContain('pointer-events: none')
    expect(baseOf('.mobile-menu__sun')).toContain('pointer-events: none')
    expect(baseOf('.mobile-menu__sun')).toMatch(/width:\s*260px/)
    expect(baseOf('.mobile-menu__sun')).toContain('display: none')
    expect(bodyIn(blockAfter(css, TALL), '.mobile-menu__sun')).toContain('display: block')
    expect(bodyIn(css, '.mobile-menu__sun circle')).toContain('fill: var(--accent)')
  })
})

describe('itens do menu', () => {
  it('cada item tem 76 px, número de 13 px e título de 44 px em caixa alta', () => {
    const link = baseOf('.mobile-menu__link')
    expect(link).toMatch(/min-height:\s*76px/)
    expect(link).toContain('box-sizing: border-box')
    expect(link).toContain('gap: var(--space-3)')
    expect(link).toMatch(/border-bottom:\s*1px solid var\(--divider\)/)
    expect(baseOf('.mobile-menu__number')).toMatch(/width:\s*28px/)
    expect(baseOf('.mobile-menu__number')).toContain('font-size: 0.8125rem')
    expect(baseOf('.mobile-menu__number')).toContain('color: var(--accent-text)')
    const label = baseOf('.mobile-menu__label')
    expect(label).toMatch(/font-size:\s*min\(2\.75rem,\s*11.3vw\)/)
    expect(label).toContain('letter-spacing: -0.04em')
    expect(label).toContain('text-transform: uppercase')
  })

  it('o título mais longo quebra em vez de vazar em 320 px', () => {
    expect(baseOf('.mobile-menu__label')).toContain('overflow-wrap: anywhere')
    expect(baseOf('.mobile-menu__label')).toMatch(/min-width:\s*0/)
    expect(baseOf('.mobile-menu__label')).toMatch(/font-size:\s*min\(2\.75rem,\s*11.3vw\)/)
  })

  it('a página atual fica em cinza, como a home no artboard', () => {
    expect(baseOf('.mobile-menu__link[aria-current="page"]')).toContain('color: var(--text-2)')
    expect(baseOf('.mobile-menu__link[aria-current="page"] .mobile-menu__number')).toContain(
      'color: var(--text-2)',
    )
  })

  it('o contato ocupa a largura toda, em laranja, com texto escuro e borda de 2 px', () => {
    const cta = baseOf('.mobile-menu__cta')
    expect(cta).toContain('background: var(--accent)')
    expect(cta).toContain('color: var(--on-accent)')
    expect(cta).toMatch(/margin-inline:\s*calc\(-1 \* var\(--page-margin\)\)/)
    expect(cta).toMatch(/padding-inline:\s*var\(--page-margin\)/)
    expect(cta).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
    expect(baseOf('.mobile-menu__cta .mobile-menu__number')).toContain('color: var(--on-accent)')
  })

  it('o anel de foco do contato usa a cor do texto escuro, que contrasta com o laranja', () => {
    expect(baseOf('.mobile-menu__cta:focus-visible')).toContain('outline-color: var(--on-accent)')
  })

  it('o foco por teclado tem anel de 3 px, por dentro para não cortar na borda do painel', () => {
    const ring = baseOf('.mobile-menu__link:focus-visible')
    expect(ring).toMatch(/outline:\s*3px solid var\(--focus\)/)
    expect(ring).toMatch(/outline-offset:\s*-3px/)
  })
})

describe('rodapé do painel', () => {
  it('tem borda de 2 px em cima, 16 px de respiro e itens de 44 px', () => {
    const footer = baseOf('.mobile-menu__footer')
    expect(footer).toMatch(/border-top:\s*var\(--bw\) solid var\(--divider\)/)
    expect(footer).toContain('justify-content: space-between')
    expect(footer).toContain('padding: var(--space-3) var(--page-margin)')
    expect(baseOf('.mobile-menu__nav')).toContain('padding: var(--space-3) var(--page-margin) 0')
    expect(bodyIn(css, '.mobile-menu__footer .lang-switch')).toContain('font-size: 0.8125rem')
    expect(bodyIn(css, '.mobile-menu__footer .lang-switch__link')).toMatch(/min-height:\s*44px/)
    expect(bodyIn(css, '.mobile-menu__footer .lang-switch__link')).toMatch(/min-width:\s*44px/)
    const motion = bodyIn(css, '.mobile-menu__footer .motion-toggle')
    expect(motion).toMatch(/min-width:\s*44px/)
    expect(motion).toMatch(/min-height:\s*44px/)
    const theme = bodyIn(css, '.mobile-menu__footer .theme-toggle')
    expect(theme).toMatch(/min-width:\s*44px/)
    expect(theme).toMatch(/min-height:\s*44px/)
  })

  it('o painel sempre fica atrás do rodapé de controles: o rodapé empurra para o fim', () => {
    expect(baseOf('.mobile-menu__nav')).toMatch(/flex:\s*1/)
  })
})

describe('texto japonês', () => {
  it('não fixa família: a fonte vem da regra de :lang(ja) do site', () => {
    expect(baseOf('.mobile-menu__jp')).not.toContain('font-family')
  })
})

describe('página atrás do painel', () => {
  it('com o menu aberto o corpo não rola', () => {
    expect(bodyIn(css, 'html[data-menu-open="true"]')).toContain('overflow: hidden')
  })
})

describe('movimento e tokens', () => {
  it('não há transição no painel, e reduzir movimento não precisa desligar nada', () => {
    expect(css).not.toMatch(/transition:/)
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|lab\(/)
  })

  it('a sombra de página do botão de menu não vaza para o layout.css', () => {
    expect(layout).not.toContain('mobile-menu')
  })
})
