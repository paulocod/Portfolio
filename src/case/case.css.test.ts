import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/case/case.css', 'utf8')

const TABLET = '@media (min-width: 768px)'
const DESKTOP = '@media (min-width: 1024px)'
const WIDE = '@media (min-width: 1280px)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'
const MOTION = '@media (prefers-reduced-motion: no-preference)'

const mediaBody = (media: string): string => {
  const start = css.indexOf(`${media} {`)
  if (start === -1) return ''
  const open = css.indexOf('{', start)
  let depth = 0
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === '{') depth += 1
    if (css[index] === '}') depth -= 1
    if (depth === 0) return css.slice(open + 1, index)
  }
  return ''
}

const bodyOf = (selector: string, media?: string): string => {
  const source = media ? mediaBody(media) : (css.split('@media')[0] ?? '')
  return [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')
}

describe('fundo do tema', () => {
  it.each(['.case-shell', '.case-pager'])('%s pinta o fundo e o texto do tema', (selector) => {
    const body = bodyOf(selector)
    expect(body).toContain('background: var(--bg)')
    expect(body).toContain('color: var(--text)')
  })
})

describe('cabeçalho do caso', () => {
  it('tem fundo pontilhado e borda de 2 px, e pinta o fundo do tema', () => {
    const hero = bodyOf('.case-hero')
    expect(hero).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
    expect(hero).toContain('background: var(--bg)')
    expect(bodyOf('.case-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(bodyOf('.case-hero', DESKTOP)).toContain('min-height: 560px')
  })

  it('o título sobe de 60 para 132 px, com entrelinha 0,88 e depois 0,86 e tracking -0,055em', () => {
    const title = bodyOf('.case-hero__title')
    expect(title).toContain('letter-spacing: -0.055em')
    expect(title).toContain('line-height: 0.88')
    expect(title).toMatch(/font-size:\s*min\(clamp\(3\.75rem,[^;]*8\.25rem\),\s*15vw\)/)
    expect(title).toContain('overflow-wrap: anywhere')
    expect(title).toContain('hyphens: auto')
    expect(bodyOf('.case-hero__title', DESKTOP)).toContain('line-height: 0.86')
  })

  it('a extrusão laranja é uma pilha de sombras duras, de 1 px no mobile e 2 px no desktop', () => {
    const shadow = bodyOf('.case-hero__title')
    expect(shadow).toContain('1px 1px 0 var(--accent)')
    expect(shadow).toContain('6px 6px 0 var(--accent)')
    const wide = bodyOf('.case-hero__title', DESKTOP)
    expect(wide).toContain('2px 2px 0 var(--accent)')
    expect(wide).toContain('12px 12px 0 var(--accent)')
  })
})

describe('título 3D', () => {
  it('gira até 18° com a variável do scroll, em perspectiva, com suavização de 200 ms', () => {
    const turn = bodyOf('.case-hero__title', MOTION)
    expect(turn).toMatch(
      /transform:\s*perspective\(\d+px\) rotateY\(calc\(var\(--case-turn, 0\) \* 18deg\)\)/,
    )
    expect(turn).toContain('transform-origin: left center')
    expect(turn).toMatch(/transition:\s*transform 200ms ease-out/)
  })

  it('com reduzir movimento fica com contorno de 3 px e sombra dura de 6 px, sem rotação', () => {
    const fallback = bodyOf('.case-hero__title', REDUCED)
    expect(fallback).toContain('-webkit-text-stroke: 3px var(--text)')
    expect(fallback).toContain('color: transparent')
    expect(fallback).toContain('text-shadow: 6px 6px 0 var(--accent)')
    expect(fallback).toContain('transform: none')
  })

  it('o botão de parar as animações dá o mesmo resultado que a preferência do sistema', () => {
    const fallback = bodyOf('html[data-motion="reduced"] .case-hero__title')
    expect(fallback).toContain('-webkit-text-stroke: 3px var(--text)')
    expect(fallback).toContain('color: transparent')
    expect(fallback).toContain('text-shadow: 6px 6px 0 var(--accent)')
    expect(fallback).toContain('transform: none')
  })
})

describe('ficha', () => {
  it('são duas colunas no mobile e quatro no desktop, com borda de cima de 2 px', () => {
    expect(bodyOf('.case-meta')).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(bodyOf('.case-meta')).toMatch(/border-top:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.case-meta', DESKTOP)).toContain(
      'grid-template-columns: repeat(4, minmax(0, 1fr))',
    )
  })

  it('o rótulo é laranja legível, mono de 10 e depois 11 px', () => {
    const term = bodyOf('.case-meta dt')
    expect(term).toContain('color: var(--accent-text)')
    expect(term).toContain('font-size: 0.625rem')
    expect(bodyOf('.case-meta dt', TABLET)).toContain('font-size: 0.6875rem')
  })
})

describe('corpo', () => {
  it('no desktop são duas colunas: 240 px de índice e o conteúdo, com 48 px entre elas', () => {
    const body = bodyOf('.case-body', DESKTOP)
    expect(body).toContain('grid-template-columns: 240px minmax(0, 1fr)')
    expect(body).toContain('column-gap: 48px')
  })

  it('o índice fica preso a 24 px do topo no desktop e vira uma fila rolável no mobile', () => {
    expect(bodyOf('.case-nav', DESKTOP)).toContain('position: sticky')
    expect(bodyOf('.case-nav', DESKTOP)).toContain('top: 24px')
    expect(bodyOf('.case-nav__list')).toContain('overflow-x: auto')
  })

  it('a parte ativa é uma pílula invertida no mobile e uma linha com borda laranja e fundo de superfície no desktop', () => {
    const chip = bodyOf('.case-nav__link[aria-current="location"]')
    expect(chip).toContain('background: var(--text)')
    expect(chip).toContain('color: var(--bg)')
    const row = bodyOf('.case-nav__link[aria-current="location"]', DESKTOP)
    expect(row).toContain('border-left-color: var(--accent)')
    expect(row).toContain('background: var(--surface)')
  })

  it('os itens do índice têm 44 px no mobile e voltam ao tamanho do design no desktop', () => {
    expect(bodyOf('.case-nav__link')).toContain('min-height: 44px')
    expect(bodyOf('.case-nav__link', DESKTOP)).toContain('min-height: 0')
  })
})

describe('mobile e foco', () => {
  it('a ficha só tem linha embaixo na primeira fileira, e o índice fecha com borda de 2 px', () => {
    expect(bodyOf('.case-meta > div:nth-child(-n + 2)')).toMatch(
      /border-bottom:\s*1px solid var\(--divider\)/,
    )
    expect(bodyOf('.case-meta > div')).not.toContain('border-bottom')
    expect(bodyOf('.case-nav')).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
  })

  it('o pager tem divisória de 1 px entre anterior e próximo no mobile', () => {
    expect(bodyOf('.case-pager__link:first-child')).toMatch(
      /border-right:\s*1px solid var\(--divider\)/,
    )
    expect(bodyOf('.case-pager__link:first-child', DESKTOP)).toContain('border-right: 0')
  })

  it('o link de voltar e os itens do índice têm foco pelo token, e o voltar tem sublinhado laranja no desktop', () => {
    for (const selector of ['.case-hero__back:focus-visible', '.case-nav__link:focus-visible']) {
      expect(bodyOf(selector), selector).toMatch(/outline:\s*3px solid var\(--focus\)/)
    }
    expect(bodyOf('.case-hero__back', DESKTOP)).toMatch(
      /border-bottom:\s*2px solid var\(--accent\)/,
    )
  })
})

describe('blocos', () => {
  it('têm 32 px de respiro e linha de 1 px embaixo', () => {
    const block = bodyOf('.case-block')
    expect(block).toContain('padding-block: 32px')
    expect(block).toMatch(/border-bottom:\s*1px solid var\(--divider\)/)
  })

  it('o título da parte é um botão mono laranja de 11 px, maiúsculo, com foco visível', () => {
    const button = bodyOf('.case-block__toggle')
    expect(button).toContain('color: var(--accent-text)')
    expect(button).toContain('font-size: 0.6875rem')
    expect(button).toContain('text-transform: uppercase')
    expect(button).toContain('min-height: 44px')
    expect(bodyOf('.case-block__toggle:focus-visible')).toMatch(
      /outline:\s*3px solid var\(--focus\)/,
    )
  })

  it('o painel fechado some de verdade', () => {
    expect(bodyOf('.case-block__panel[hidden]')).toContain('display: none')
  })

  it('a decisão é um card de superfície com sombra dura de 5 px no mobile e 6 px no desktop', () => {
    const card = bodyOf('.case-decision')
    expect(card).toContain('background: var(--surface)')
    expect(card).toContain('box-shadow: 5px 5px 0 var(--divider)')
    expect(bodyOf('.case-decision', DESKTOP)).toContain('box-shadow: 6px 6px 0 var(--divider)')
  })

  it('o resultado usa número de 56 px, com o primeiro em contorno e o último em laranja', () => {
    expect(bodyOf('.case-result__value')).toContain('font-size: 3.5rem')
    expect(bodyOf('.case-result__value', DESKTOP)).toContain('font-size: 4.5rem')
    expect(bodyOf('.case-result:nth-child(-n + 2) .case-result__value')).toContain(
      '-webkit-text-stroke: 2px var(--text)',
    )
    expect(bodyOf('.case-result:last-child .case-result__value')).toContain(
      'color: var(--accent-text)',
    )
  })

  it('ganhei é verde e perdi é âmbar, pelos tokens', () => {
    expect(bodyOf('.case-tradeoff--gained dt')).toContain('color: var(--success)')
    expect(bodyOf('.case-tradeoff--lost dt')).toContain('color: var(--warning)')
  })
})

describe('stack', () => {
  it('os chips têm 11 px no mobile e 12 px no desktop', () => {
    expect(bodyOf('.case-stack__item')).toContain('font-size: 0.6875rem')
    expect(bodyOf('.case-stack__item', DESKTOP)).toContain('font-size: 0.75rem')
  })
})

describe('diagrama', () => {
  it('a versão em linha só aparece em tela larga, onde cabe, e a vertical no resto', () => {
    expect(bodyOf('.case-diagram__row')).toContain('display: none')
    expect(bodyOf('.case-diagram__row', WIDE)).toContain('display: flex')
    expect(bodyOf('.case-diagram__stack')).toContain('display: flex')
    expect(bodyOf('.case-diagram__stack', WIDE)).toContain('display: none')
  })

  it('o barramento é laranja com texto escuro e o banco é tracejado', () => {
    expect(bodyOf('.case-diagram__bus')).toContain('background: var(--accent)')
    expect(bodyOf('.case-diagram__bus')).toContain('color: var(--on-accent)')
    expect(bodyOf('.case-diagram__db')).toMatch(/border:\s*2px dashed var\(--text-2\)/)
  })
})

describe('links e navegação', () => {
  it('os botões de link têm 8 px entre o texto e a seta', () => {
    expect(bodyOf('.case-link')).toContain('gap: 8px')
  })

  it('os botões têm 52 px no mobile e 48 px no desktop, o de demonstração em laranja', () => {
    expect(bodyOf('.case-link')).toContain('min-height: 52px')
    expect(bodyOf('.case-link', DESKTOP)).toContain('min-height: 48px')
    expect(bodyOf('.case-link--demo')).toContain('background: var(--accent)')
    expect(bodyOf('.case-link--demo')).toContain('box-shadow: 4px 4px 0 var(--text)')
  })

  it('anterior e próximo têm borda dupla e 160 px no desktop', () => {
    expect(bodyOf('.case-pager')).toMatch(/border-block:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.case-pager__inner', DESKTOP)).toContain('min-height: 156px')
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento desliga transições e deslocamentos', () => {
    const reduce = mediaBody(REDUCED)
    expect(reduce).toContain('transition: none')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
