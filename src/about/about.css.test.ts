import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/about/about.css', 'utf8')

const TABLET = '@media (min-width: 768px)'
const DESKTOP = '@media (min-width: 1024px)'
const WIDE = '@media (min-width: 1366px)'
const MOTION = '@media (prefers-reduced-motion: no-preference)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'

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
  it.each(['.about-hero', '.about-block'])('%s pinta o fundo e o texto do tema', (selector) => {
    const body = bodyOf(selector)
    expect(body).toContain('background: var(--bg)')
    expect(body).toContain('color: var(--text)')
  })
})

describe('cabeçalho', () => {
  it('tem fundo pontilhado, borda de 2 px e 520 px no desktop, com grade 7 por 5 e --space-6 entre as colunas', () => {
    expect(bodyOf('.about-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(bodyOf('.about-hero')).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.about-hero', DESKTOP)).toContain('min-height: 518px')
    expect(bodyOf('.about-hero__inner', DESKTOP)).toContain('min-height: 518px')
    const inner = bodyOf('.about-hero__inner', DESKTOP)
    expect(inner).toContain('grid-template-columns: minmax(0, 7fr) minmax(0, 5fr)')
    expect(inner).toContain('column-gap: var(--space-6)')
  })

  it('o título sobe de 84 para 136 px, com entrelinha 0,86 e -0,055em, e a segunda palavra é contorno', () => {
    const title = bodyOf('.about-hero__title')
    expect(title).toContain('letter-spacing: -0.055em')
    expect(title).toContain('line-height: 0.86')
    expect(title).toMatch(/font-size:\s*min\(clamp\(5\.25rem,[^;]*8\.5rem\),\s*21\.5vw\)/)
    expect(bodyOf('.about-hero__outline')).toContain('-webkit-text-stroke: 2px var(--text)')
    expect(bodyOf('.about-hero__outline', DESKTOP)).toContain(
      '-webkit-text-stroke: 3px var(--text)',
    )
  })

  it('o apoio tem 16 px no mobile e 19 px no desktop e no máximo 54ch, que dá de 60 a 68 caracteres por linha', () => {
    const lead = bodyOf('.about-hero__lead')
    expect(lead).toContain('max-width: 54ch')
    expect(lead).toContain('font-size: 1rem')
    expect(bodyOf('.about-hero__lead', DESKTOP)).toContain('font-size: 1.1875rem')
  })

  it('os marcos são mono maiúsculo, em coluna no mobile e em linha com --space-5 no desktop, com o valor laranja', () => {
    expect(bodyOf('.about-hero__milestones')).toContain('flex-direction: column')
    expect(bodyOf('.about-hero__milestones', DESKTOP)).toContain('flex-direction: row')
    expect(bodyOf('.about-hero__milestones', DESKTOP)).toContain('gap: var(--space-5)')
    expect(bodyOf('.about-hero__milestones b')).toContain('color: var(--accent-text)')
  })
})

describe('planos 2.5D', () => {
  it('cada plano é deslocado pelo ponteiro e pelo scroll, na proporção do seu fator, com 100 px de alcance', () => {
    expect(bodyOf('.about-layers')).toContain('--plane-range: 100px')
    const layer = bodyOf('.about-layer', MOTION)
    expect(layer).toContain('calc(var(--layer-x, 0) * var(--plane-range) * var(--plane-factor))')
    expect(layer).toContain('calc(var(--layer-y, 0) * var(--plane-range) * var(--plane-factor))')
    expect(css).not.toContain('--layer-scroll')
  })

  it('a suavização é de 120 ms', () => {
    expect(bodyOf('.about-layer', MOTION)).toMatch(/transition:\s*transform 120ms ease-out/)
  })

  it('os planos só se movem dentro de no-preference: fora dele, e com reduzir movimento, não há transformação', () => {
    const start = css.indexOf(`${MOTION} {`)
    const inner = mediaBody(MOTION)
    const outside = css.slice(0, start) + css.slice(css.indexOf('{', start) + inner.length + 2)
    expect(outside).not.toMatch(/(?<!text-)transform:/)
    expect(outside).not.toMatch(/transition:/)
    expect(css.includes(REDUCED)).toBe(false)
  })

  it('as posições e os tamanhos seguem o artboard a partir de 1366 px, onde a coluna comporta o palco: 380x340, 380x320 e 340x300', () => {
    const wide = (selector: string) => bodyOf(selector, WIDE)
    expect(wide('.about-layer--grid')).toContain('width: 380px')
    expect(wide('.about-layer--grid')).toContain('height: 340px')
    expect(wide('.about-layer--shapes')).toContain('left: 60px')
    expect(wide('.about-layer--photo')).toContain('width: 340px')
    expect(wide('.about-layer--photo')).toContain('box-shadow: 8px 8px 0 var(--text)')
    expect(wide('.about-layers')).toContain('height: 420px')
    expect(bodyOf('.about-layer--grid', DESKTOP)).toBe('')
    expect(bodyOf('.about-layers', DESKTOP)).not.toContain('height: 420px')
  })

  it('a foto cobre o plano 3 sem distorcer, e o marcador sem foto é rótulo mono escuro sobre o laranja', () => {
    expect(bodyOf('.about-photo__image')).toContain('object-fit: cover')
    const placeholder = bodyOf('.about-photo__placeholder')
    expect(placeholder).toContain('color: var(--on-accent)')
    expect(placeholder).toContain('font-family: var(--font-mono)')
    expect(css).not.toContain('about-layer--art')
    expect(css).not.toContain('svg')
  })

  it('no mobile são 250x220, 250x210 e 240x200 numa caixa de 300 px', () => {
    expect(bodyOf('.about-layers')).toContain('height: 300px')
    expect(bodyOf('.about-layer--grid')).toContain('width: 250px')
    expect(bodyOf('.about-layer--shapes')).toContain('height: 210px')
    expect(bodyOf('.about-layer--photo')).toContain('box-shadow: 6px 6px 0 var(--text)')
  })

  it('as cores vêm dos tokens: elevado com borda divisória, azul secundário e laranja de destaque', () => {
    expect(bodyOf('.about-layer--grid')).toContain('background: var(--elevated)')
    expect(bodyOf('.about-layer--shapes')).toContain('background: var(--secondary)')
    expect(bodyOf('.about-layer--photo')).toContain('background: var(--accent)')
  })
})

describe('filosofia', () => {
  it('é uma lista de linhas com número de 36 px em contorno no mobile e quatro colunas com número de 96 px no desktop', () => {
    expect(bodyOf('.about-rule')).toContain('grid-template-columns: 48px minmax(0, 1fr)')
    expect(bodyOf('.about-rule__number')).toContain('font-size: 2.25rem')
    expect(bodyOf('.about-rule__number')).toContain('-webkit-text-stroke: 1.5px var(--accent-text)')
    expect(bodyOf('.about-rules', DESKTOP)).toContain(
      'grid-template-columns: repeat(4, minmax(0, 1fr))',
    )
    expect(bodyOf('.about-rule__number', DESKTOP)).toContain('font-size: 6rem')
    expect(bodyOf('.about-rule__number', DESKTOP)).toContain(
      '-webkit-text-stroke: 2px var(--accent-text)',
    )
  })

  it('o texto da regra tem 14 px no mobile e 15 px no desktop, com entrelinha de 1,5 e 1,55', () => {
    expect(bodyOf('.about-rule__text')).toContain('font-size: 0.875rem')
    expect(bodyOf('.about-rule__text', DESKTOP)).toContain('font-size: 0.9375rem')
    expect(bodyOf('.about-rule__text', DESKTOP)).toContain('line-height: 1.55')
  })
})

describe('mobile enxuto', () => {
  it('as linhas de meta da filosofia e dos interesses só aparecem no desktop, como no artboard mobile', () => {
    expect(bodyOf('.about-block__meta')).toContain('display: none')
    expect(bodyOf('.about-block__meta', DESKTOP)).toContain('display: block')
  })

  it('a filosofia ocupa os 520 px do artboard no desktop, com as regras preenchendo o resto', () => {
    expect(bodyOf('.about-philosophy .page-container', DESKTOP)).toContain('min-height: 518px')
    expect(bodyOf('.about-rules', DESKTOP)).toContain('flex: 1')
  })
})

describe('títulos de seção', () => {
  it('sobem de 40 para 72 px, com entrelinha 0,9 e -0,04em', () => {
    const title = bodyOf('.about-block__title')
    expect(title).toContain('font-size: 2.5rem')
    expect(title).toContain('letter-spacing: -0.04em')
    expect(title).toContain('line-height: 0.9')
    expect(bodyOf('.about-block__title', DESKTOP)).toContain('font-size: 4.5rem')
  })
})

describe('planos no tema claro', () => {
  it('as bordas dos planos de formas e da foto são escuras nos dois temas', () => {
    expect(bodyOf('.about-layer--shapes')).toMatch(/border:\s*2px solid var\(--on-accent\)/)
    expect(bodyOf('.about-layer--photo')).toMatch(/border:\s*2px solid var\(--on-accent\)/)
  })
})

describe('interesses', () => {
  it('os chips têm 12 px e 8 por 16 px no mobile, e 15 px e 16 px no desktop, pela escala de espaço', () => {
    const chip = bodyOf('.about-chip')
    expect(chip).toContain('font-size: 0.75rem')
    expect(chip).toContain('padding: var(--space-2) var(--space-3)')
    expect(bodyOf('.about-chip', DESKTOP)).toContain('font-size: 0.9375rem')
    expect(bodyOf('.about-chip', DESKTOP)).toContain('padding: var(--space-3)')
  })

  it('todos os chips têm 2 px de borda, para terem a mesma altura', () => {
    expect(bodyOf('.about-chip')).toMatch(/border:\s*2px solid transparent/)
    expect(bodyOf('.about-chip--accent')).toMatch(/border-color:\s*var\(--bg\)/)
    expect(bodyOf('.about-chip--light')).toMatch(/border-color:\s*var\(--text\)/)
  })

  it('as quatro variações: contorno, laranja cheio, claro cheio e tracejado laranja', () => {
    expect(bodyOf('.about-chip--outline')).toMatch(/border-color:\s*var\(--text\)/)
    expect(bodyOf('.about-chip--accent')).toContain('background: var(--accent)')
    expect(bodyOf('.about-chip--accent')).toContain('color: var(--on-accent)')
    expect(bodyOf('.about-chip--light')).toContain('background: var(--text)')
    expect(bodyOf('.about-chip--light')).toContain('color: var(--bg)')
    expect(bodyOf('.about-chip--dashed')).toContain('border-style: dashed')
    expect(bodyOf('.about-chip--dashed')).toMatch(/border-color:\s*var\(--accent\)/)
    expect(bodyOf('.about-chip--dashed')).toContain('color: var(--accent-text)')
  })
})

describe('método', () => {
  it('a linha tem 32 px de número no mobile e 56 / 180 / 1fr no desktop', () => {
    expect(bodyOf('.about-step')).toContain('grid-template-columns: 32px minmax(0, 1fr)')
    expect(bodyOf('.about-step', DESKTOP)).toContain(
      'grid-template-columns: 56px 180px minmax(0, 1fr)',
    )
    expect(bodyOf('.about-step', DESKTOP)).toContain('column-gap: var(--space-3)')
  })

  it('a grade do método é 5 por 7 com --space-6 no desktop', () => {
    const grid = bodyOf('.about-method__inner', DESKTOP)
    expect(grid).toContain('grid-template-columns: minmax(0, 5fr) minmax(0, 7fr)')
    expect(grid).toContain('column-gap: var(--space-6)')
  })

  it('a primeira linha tem borda de 2 px, as outras 1 px, e a última fecha com 2 px', () => {
    expect(bodyOf('.about-step')).toMatch(/border-top:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.about-step:first-child')).toMatch(/border-top:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.about-step:last-child')).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
  })

  it('o texto de apoio nunca passa de 54ch, que mede de 60 a 68 caracteres por linha', () => {
    expect(bodyOf('.about-step__text')).toContain('max-width: 54ch')
    expect(bodyOf('.about-rule__text')).toContain('max-width: 54ch')
  })
})

describe('tokens', () => {
  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })

  it('tablet não tem regra própria que quebre o mobile', () => {
    expect(css.includes(TABLET)).toBe(false)
  })
})

describe('o que eu faço', () => {
  it('a linha tem número de 40 px no mobile e 56 / 5fr / 7fr no desktop, com espaço da escala', () => {
    expect(bodyOf('.about-area')).toContain('grid-template-columns: 40px minmax(0, 1fr)')
    expect(bodyOf('.about-area')).toContain('column-gap: var(--space-3)')
    expect(bodyOf('.about-area')).toContain('padding-block: var(--space-3)')
    expect(bodyOf('.about-area', DESKTOP)).toContain(
      'grid-template-columns: 56px minmax(0, 5fr) minmax(0, 7fr)',
    )
  })

  it('linhas separadas pela divisória, número laranja em mono e título em display', () => {
    expect(bodyOf('.about-area')).toMatch(/border-top:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.about-area:last-child')).toMatch(/border-bottom:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.about-area__number')).toContain('color: var(--accent-text)')
    expect(bodyOf('.about-area__number')).toContain('font-family: var(--font-mono)')
    expect(bodyOf('.about-area__title')).toContain('font-family: var(--font-display)')
    expect(bodyOf('.about-area__text')).toContain('color: var(--text-2)')
  })
})

describe('stack', () => {
  it('os grupos ficam em uma coluna no mobile e em duas no desktop, com espaço da escala', () => {
    expect(bodyOf('.about-stack__groups')).toContain('gap: var(--space-5)')
    expect(bodyOf('.about-stack__groups', DESKTOP)).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
  })

  it('cada item tem nome, nível e projetos, com linha divisória', () => {
    expect(bodyOf('.about-stack__item')).toMatch(/border-top:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.about-stack__item')).toContain('padding-block: var(--space-3)')
    expect(bodyOf('.about-stack__name')).toContain('font-family: var(--font-display)')
    expect(bodyOf('.about-stack__group-title')).toContain('font-family: var(--font-mono)')
  })

  it('o link do projeto tem foco visível e alvo de 44 px no toque', () => {
    expect(bodyOf('.about-stack__link')).toContain('color: var(--accent-text)')
    expect(css).toMatch(
      /\.about-stack__link:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--focus\)/,
    )
    expect(bodyOf('.about-stack__link', '@media (pointer: coarse)')).toContain('min-height: 44px')
  })
})

describe('índice e seletor de seção', () => {
  it('no mobile é uma faixa fixa no topo com rolagem lateral e alvos de 44 px', () => {
    expect(bodyOf('.about-nav')).toContain('position: sticky')
    expect(bodyOf('.about-nav')).toContain('background: var(--bg)')
    expect(bodyOf('.about-nav__list')).toContain('overflow-x: auto')
    expect(bodyOf('.about-nav__link')).toContain('min-height: 44px')
  })

  it('a seção atual é marcada pela cor, e o foco é visível', () => {
    expect(css).toMatch(
      /\.about-nav__link\[aria-current="location"\]\s*\{[^}]*background: var\(--text\)/,
    )
    expect(css).toMatch(
      /\.about-nav__link:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--focus\)/,
    )
  })

  it('só vira coluna lateral a partir de 1366 px, para a filosofia e o método não apertarem entre 1024 e 1365', () => {
    expect(bodyOf('.about-body', WIDE)).toContain('grid-template-columns: 200px minmax(0, 1fr)')
    expect(bodyOf('.about-nav', WIDE)).toContain('top: var(--space-4)')
    expect(bodyOf('.about-nav__list', WIDE)).toContain('flex-direction: column')
    for (const selector of ['.about-body', '.about-nav', '.about-nav__list', '.about-nav__link'])
      expect(bodyOf(selector, DESKTOP), selector).toBe('')
  })
})

describe('foco e âncora abaixo da faixa fixa', () => {
  it('abaixo de 1366 px a página da Sobre reserva no topo a altura da faixa, para nada focado ficar atrás dela', () => {
    expect(bodyOf('html:has(.about-nav)', '@media (max-width: 1365px)')).toContain(
      'scroll-padding-top: var(--space-8)',
    )
    expect(bodyOf('html:has(.about-nav)')).toBe('')
    expect(bodyOf('.about-content > section')).toBe('')
  })
})

describe('toque no índice lateral', () => {
  it('com ponteiro grosso o link do índice mantém 44 px, e a regra vem depois da do índice lateral', () => {
    expect(bodyOf('.about-nav__link', '@media (pointer: coarse)')).toContain('min-height: 44px')
    expect(css.indexOf('@media (pointer: coarse)')).toBeGreaterThan(css.indexOf(WIDE))
  })
})
