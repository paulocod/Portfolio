import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/components/layout/mobile-menu.css', 'utf8')
const layout = readFileSync('src/components/layout/layout.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'
const MOBILE_ONLY = '@media (width < 1024px)'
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
  it('o nav some exatamente onde o menu do celular aparece, sem fração de pixel com os dois ou nenhum', () => {
    expect(css).not.toMatch(/max-width:\s*\d+\.\d+px/)
    expect(blockAfter(css, MOBILE_ONLY)).not.toBe('')
    expect(blockAfter(css, DESKTOP)).not.toBe('')
  })

  it('abaixo de 1024 px o nav horizontal some e a barra tem 64 px com a borda', () => {
    expect(mobile('.site-header .site-nav')).toContain('display: none')
    expect(mobile('.site-header .site-header__bar')).toMatch(/min-height:\s*62px/)
    expect(css).not.toContain('site-header__top')
  })

  it('o logo do mobile é o mesmo do desktop: bolinha de 16 px e nome de 22 px', () => {
    expect(mobile('.site-header .site-logo')).toBe('')
    expect(mobile('.site-header .site-logo__mark')).toBe('')
    expect(bodyIn(css, '.mobile-menu__bar .site-logo')).toMatch(/min-height:\s*44px/)
    expect(bodyIn(css, '.mobile-menu__bar .site-logo')).not.toContain('font-size')
  })

  it('o botão de abrir é o IconButton de 44 px, com o ícone de 22 px', () => {
    const button = bodyIn(css, '.mobile-menu__opener .ui-icon-button')
    expect(button).toMatch(/min-width:\s*44px/)
    expect(button).toMatch(/min-height:\s*44px/)
    const icon = bodyIn(css, '.mobile-menu__opener .ui-icon-button__icon svg')
    expect(icon).toMatch(/width:\s*22px/)
    expect(icon).toMatch(/height:\s*22px/)
    expect(css).not.toContain('menu-toggle')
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
    expect(baseOf('.mobile-menu__dots')).toContain('opacity: 0.6')
    expect(baseOf('.mobile-menu__sun')).toMatch(/bottom:\s*90px/)
    expect(baseOf('.mobile-menu__sun')).toContain('pointer-events: none')
    expect(baseOf('.mobile-menu__sun')).toMatch(/width:\s*260px/)
    expect(baseOf('.mobile-menu__sun')).toContain('display: none')
    expect(bodyIn(blockAfter(css, TALL), '.mobile-menu__sun')).toContain('display: block')
    expect(bodyIn(css, '.mobile-menu__sun circle')).toContain('fill: var(--accent)')
  })
})

describe('itens do menu', () => {
  it('cada item tem 76 px, número de 14 px e título de 44 px em caixa alta', () => {
    const link = baseOf('.mobile-menu__link')
    expect(link).toMatch(/min-height:\s*76px/)
    expect(link).toContain('box-sizing: border-box')
    expect(link).toContain('gap: var(--space-3)')
    expect(link).toMatch(/border-bottom:\s*1px solid var\(--divider\)/)
    expect(baseOf('.mobile-menu__number')).toMatch(/width:\s*28px/)
    expect(baseOf('.mobile-menu__number')).toContain('font-size: var(--fs-sm)')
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

  it('a página atual tem uma marca visível além da cor: o rótulo sublinhado, como o Contato', () => {
    const label = baseOf('.mobile-menu__link[aria-current="page"] .mobile-menu__label')
    expect(label).toMatch(/text-decoration:\s*underline/)
    expect(label).toMatch(/text-decoration-thickness:\s*var\(--bw\)/)
    expect(label).toMatch(/text-underline-offset:\s*var\(--space-1\)/)
    expect(label).not.toMatch(
      /(?:^|[;\s])(?:color|background|padding|margin|border|width|min-height|height|line-height|font-size|font-weight|display):/,
    )
    expect(baseOf('.mobile-menu__label')).not.toMatch(/text-decoration/)
    expect(baseOf('.mobile-menu__link')).toContain('text-decoration: none')
    expect(baseOf('.mobile-menu__label')).toMatch(/font-weight:\s*700/)
    expect(baseOf('.mobile-menu__link[aria-current="page"]')).not.toMatch(/font-weight/)
    expect(baseOf('.mobile-menu__link[aria-current="page"]')).toContain('color: var(--text-2)')
  })

  it('o contato na página atual usa o sublinhado do rótulo, e não um sublinhado no link inteiro que pegaria o número', () => {
    const menu = readFileSync('src/components/layout/MobileMenu.tsx', 'utf8')
    expect(menu).toMatch(/className="mobile-menu__link mobile-menu__cta"/)
    expect(baseOf('.mobile-menu__link[aria-current="page"] .mobile-menu__label')).toMatch(
      /text-decoration:\s*underline/,
    )
    const wholeLink = /^\.mobile-menu__(?:link|cta)(?:\[[^\]]*\]|:[\w-]+)*$|\.mobile-menu__cta/
    const decorated = [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
      .filter(([, raw]) =>
        raw
          .split(',')
          .map((part) => part.replace(/\s+/g, ' ').trim())
          .some((part) => wholeLink.test(part)),
      )
      .map(([, raw, body]) => `${raw.trim()} {${body}}`)
      .filter((rule) => /text-decoration(?!:\s*none)|text-underline/.test(rule))
    expect(decorated).toEqual([])
    expect(baseOf('.mobile-menu__cta[aria-current="page"]')).toContain('color: var(--on-accent)')
  })

  it('o contato ocupa a largura toda, em laranja, com texto escuro e borda de 2 px', () => {
    const cta = baseOf('.mobile-menu__cta')
    expect(cta).toContain('background: var(--accent)')
    expect(cta).toContain('color: var(--on-accent)')
    expect(cta).toMatch(/margin-inline:\s*calc\(-1 \* var\(--page-margin\)\)/)
    expect(cta).toMatch(/padding-inline:\s*var\(--page-margin\)/)
    expect(cta).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--border\)/)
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
    expect(bodyIn(css, '.mobile-menu__footer .lang-switch')).toContain('font-size: var(--fs-sm)')
    expect(bodyIn(css, '.mobile-menu__footer .lang-switch__link')).toMatch(/min-height:\s*44px/)
    expect(bodyIn(css, '.mobile-menu__footer .lang-switch__link')).toMatch(/min-width:\s*44px/)
    const buttons = bodyIn(css, '.mobile-menu__footer .ui-icon-button')
    expect(buttons).toMatch(/min-width:\s*44px/)
    expect(buttons).toMatch(/min-height:\s*44px/)
  })

  it('o painel sempre fica atrás do rodapé de controles: o rodapé empurra para o fim', () => {
    expect(baseOf('.mobile-menu__nav')).toMatch(/flex:\s*1/)
  })
})

describe('texto japonês', () => {
  it('não está no menu aberto, como no artboard MenuM', () => {
    expect(css).not.toContain('mobile-menu__jp')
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
