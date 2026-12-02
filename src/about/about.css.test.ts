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
  it.each(['.about-hero', '.about-shell', '.about-cta'])(
    '%s pinta o fundo e o texto do tema',
    (selector) => {
      const body = bodyOf(selector)
      expect(body).toMatch(/background: var\(--(bg|elevated)\)/)
      expect(body).toContain('color: var(--text)')
    },
  )
})

describe('cabeçalho', () => {
  it('no desktop é grade 1,3 por 1 com o texto à esquerda e os planos à direita, sobre fundo pontilhado', () => {
    const inner = bodyOf('.about-hero__inner', DESKTOP)
    expect(inner).toContain('grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr)')
    expect(inner).toContain('align-items: center')
    expect(bodyOf('.about-hero__dots', DESKTOP)).toContain('display: block')
    expect(bodyOf('.about-hero__dots')).toContain('display: none')
    expect(bodyOf('.about-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
  })

  it('o título vai de 72 a 132 px, com a segunda palavra em contorno', () => {
    expect(bodyOf('.about-hero__title')).toMatch(
      /font-size:\s*min\(clamp\(4\.5rem,[^;]*8\.25rem\),\s*21\.5vw\)/,
    )
    expect(bodyOf('.about-hero__outline')).toContain('-webkit-text-stroke: 2px var(--text)')
    expect(bodyOf('.about-hero__outline', DESKTOP)).toContain(
      '-webkit-text-stroke: 3px var(--text)',
    )
  })

  it('a frase é display de 22 px no mobile e 30 px no desktop, com o texto curto em cinza', () => {
    const lead = bodyOf('.about-hero__lead')
    expect(lead).toContain('font-family: var(--font-display)')
    expect(lead).toContain('font-size: 1.375rem')
    expect(bodyOf('.about-hero__lead', DESKTOP)).toContain('font-size: 1.875rem')
    expect(bodyOf('.about-hero__more')).toContain('color: var(--text-2)')
  })

  it('o ponto laranja do rótulo só aparece no desktop', () => {
    expect(bodyOf('.about-hero__dot')).toContain('display: none')
    expect(bodyOf('.about-hero__dot', DESKTOP)).toContain('display: block')
  })
})

describe('planos 2.5D', () => {
  it('cada plano é deslocado pelo ponteiro e pelo scroll, na proporção do seu fator, só com movimento permitido', () => {
    expect(bodyOf('.about-layers')).toContain('--plane-range: 100px')
    const layer = bodyOf('.about-layer', MOTION)
    expect(layer).toContain('calc(var(--layer-x, 0) * var(--plane-range) * var(--plane-factor))')
    expect(layer).toContain('calc(var(--layer-y, 0) * var(--plane-range) * var(--plane-factor))')
    expect(layer).toMatch(/transition:\s*transform 120ms ease-out/)
    const start = css.indexOf(`${MOTION} {`)
    const outside =
      css.slice(0, start) + css.slice(css.indexOf('{', start) + mediaBody(MOTION).length + 2)
    expect(outside).not.toMatch(/(?<!text-)transform:/)
    expect(outside).not.toMatch(/transition:/)
    expect(css.includes(REDUCED)).toBe(false)
  })

  it('no mobile são 281x252, 281x237 e 252x222 numa caixa de 340x304', () => {
    expect(bodyOf('.about-layers')).toContain('width: 340px')
    expect(bodyOf('.about-layers')).toContain('height: 304px')
    expect(bodyOf('.about-layer--grid')).toContain('height: 252px')
    expect(bodyOf('.about-layer--shapes')).toContain('height: 237px')
    expect(bodyOf('.about-layer--photo')).toContain('width: 252px')
  })

  it('a partir de 1366 px seguem o artboard: 380x340, 380x320 e 340x300 numa caixa de 460x420', () => {
    expect(bodyOf('.about-layers', WIDE)).toContain('width: 460px')
    expect(bodyOf('.about-layers', WIDE)).toContain('height: 420px')
    expect(bodyOf('.about-layer--grid', WIDE)).toContain('width: 380px')
    expect(bodyOf('.about-layer--shapes', WIDE)).toContain('left: 60px')
    expect(bodyOf('.about-layer--photo', WIDE)).toContain('width: 340px')
    expect(bodyOf('.about-layer--photo', WIDE)).toContain('box-shadow: 8px 8px 0 var(--accent)')
  })

  it('as cores seguem o design: elevado, azul de foco e a foto listrada com sombra laranja', () => {
    expect(bodyOf('.about-layer--grid')).toContain('background: var(--elevated)')
    expect(bodyOf('.about-layer--shapes')).toContain('background: var(--focus)')
    const photo = bodyOf('.about-layer--photo')
    expect(photo).toContain(
      'repeating-linear-gradient(135deg, var(--elevated) 0 10px, var(--surface) 10px 20px)',
    )
    expect(photo).toContain('box-shadow: 6px 6px 0 var(--accent)')
    expect(bodyOf('.about-photo__image')).toContain('object-fit: cover')
  })
})

describe('índice', () => {
  it('não aparece no mobile; a partir de 1366 px é a coluna lateral de 200 px, fixa ao rolar', () => {
    expect(bodyOf('.about-nav')).toContain('display: none')
    expect(bodyOf('.about-nav', WIDE)).toContain('display: flex')
    expect(bodyOf('.about-nav', WIDE)).toContain('position: sticky')
    expect(bodyOf('.about-body', WIDE)).toContain('grid-template-columns: 200px minmax(0, 1fr)')
  })

  it('a seção atual fica no tom do texto, e o foco é visível', () => {
    expect(css).toMatch(
      /\.about-nav__link\[aria-current="location"\]\s*\{[^}]*color: var\(--text\)/,
    )
    expect(css).toMatch(
      /\.about-nav__link:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--focus\)/,
    )
    expect(bodyOf('.about-nav__title')).toContain('color: var(--accent-text)')
  })
})

describe('toque no índice lateral', () => {
  it('com ponteiro grosso o link do índice tem 44 px, e a regra vem depois da do índice lateral', () => {
    const link = bodyOf('.about-nav__link', '@media (pointer: coarse)')
    expect(link).toContain('min-height: 44px')
    expect(link).toContain('display: flex')
    expect(link).toContain('align-items: center')
    expect(css.indexOf('@media (pointer: coarse)')).toBeGreaterThan(css.indexOf(WIDE))
  })
})

describe('seções', () => {
  it('no mobile cada seção é separada pela divisória; no desktop ficam empilhadas sem linha', () => {
    expect(bodyOf('.about-block')).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
    expect(bodyOf('.about-block', DESKTOP)).toContain('border-bottom: 0')
    expect(bodyOf('.about-content', DESKTOP)).toContain('gap: var(--space-6)')
  })

  it('o título da seção vai de 44 para 52 px, e a contagem só aparece no desktop', () => {
    expect(bodyOf('.about-block__title')).toContain('font-size: 2.75rem')
    expect(bodyOf('.about-block__title', DESKTOP)).toContain('font-size: 3.25rem')
    expect(bodyOf('.about-block__meta')).toContain('display: none')
    expect(bodyOf('.about-block__meta', DESKTOP)).toContain('display: block')
  })
})

describe('o que eu faço', () => {
  it('no desktop cada área é uma linha 56 / 320 / 1fr de 72 px, com número laranja', () => {
    expect(bodyOf('.about-area', DESKTOP)).toContain(
      'grid-template-columns: 56px 320px minmax(0, 1fr)',
    )
    expect(bodyOf('.about-area', DESKTOP)).toContain('min-height: 72px')
    expect(bodyOf('.about-area')).toMatch(/border-top:\s*var\(--bw\) solid var\(--divider\)/)
    expect(bodyOf('.about-area__number')).toContain('color: var(--accent-text)')
    expect(bodyOf('.about-area__text')).toContain('color: var(--text-2)')
  })
})

describe('stack', () => {
  it('as categorias são cartões com sombra dura, em uma coluna no mobile e duas no desktop', () => {
    expect(bodyOf('.about-stack__groups', DESKTOP)).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
    const card = bodyOf('.about-stack__group')
    expect(card).toContain('background: var(--surface)')
    expect(card).toContain('box-shadow: var(--shadow-2)')
  })

  it('o item tem alvo de 44 px no mobile, foco visível e destaque ao passar o ponteiro', () => {
    expect(bodyOf('.about-stack__item')).toContain('min-height: 44px')
    expect(css).toMatch(
      /\.about-stack__item:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--focus\)/,
    )
    expect(bodyOf('.about-stack__item:hover', '@media (hover: hover)')).toContain(
      'border-color: var(--accent)',
    )
    expect(bodyOf('.about-stack__item', '@media (pointer: coarse)')).toContain('min-height: 44px')
  })

  it('o nível é um ponto em --accent-text, que tem contraste nos dois temas: cheio para todo dia, metade para produção e vazio para estudando', () => {
    expect(bodyOf('.about-stack__dot')).toContain('border-radius: var(--radius-full)')
    expect(css).toMatch(
      /\.about-stack__item--daily \.about-stack__dot,\s*\.about-stack__level--daily \.about-stack__dot\s*\{[^}]*background: var\(--accent-text\)/,
    )
    expect(css).toMatch(
      /--production \.about-stack__dot\s*\{[^}]*linear-gradient\(90deg, var\(--accent-text\) 50%, transparent 50%\)/,
    )
    expect(css).toMatch(/--learning \.about-stack__dot\s*\{[^}]*background: transparent/)
    expect(bodyOf('.about-stack__dot')).toContain('border: var(--bw) solid var(--accent-text)')
    expect(css).not.toMatch(/about-stack__dot[^{]*\{[^}]*var\(--accent\)/)
  })

  it('a legenda no cabeçalho tem o estilo de meta e quebra para baixo do título quando não cabe', () => {
    expect(bodyOf('.about-block__head')).toContain('flex-wrap: wrap')
    const legend = bodyOf('.about-stack__legend')
    expect(legend).toContain('font-family: var(--font-mono)')
    expect(legend).toContain('color: var(--text-2)')
    expect(legend).toContain('text-transform: uppercase')
  })

  it('a frase de que cada item leva aos projetos fica à direita, só no desktop', () => {
    expect(bodyOf('.about-stack__foot')).toContain('display: none')
    expect(bodyOf('.about-stack__foot', DESKTOP)).toContain('display: flex')
    expect(bodyOf('.about-stack__usage')).toContain('display: none')
    expect(bodyOf('.about-stack__usage', DESKTOP)).toContain('margin-left: auto')
  })
})

describe('filosofia', () => {
  it('é uma lista no mobile e quatro colunas no desktop, com número em contorno laranja', () => {
    expect(bodyOf('.about-rules', DESKTOP)).toContain(
      'grid-template-columns: repeat(4, minmax(0, 1fr))',
    )
    expect(bodyOf('.about-rule__number')).toContain('-webkit-text-stroke: 2px var(--accent-text)')
    expect(bodyOf('.about-rule__number', DESKTOP)).toContain('font-size: 4rem')
  })
})

describe('como penso', () => {
  it('são cartões só com número e título, em quatro colunas no desktop', () => {
    expect(bodyOf('.about-steps', DESKTOP)).toContain(
      'grid-template-columns: repeat(4, minmax(0, 1fr))',
    )
    expect(bodyOf('.about-step')).toContain('box-shadow: var(--shadow-2)')
    expect(css).not.toContain('about-step__text')
  })
})

describe('chamada final', () => {
  it('é a faixa elevada com o título à esquerda e os botões à direita; no mobile os botões ocupam a largura', () => {
    expect(bodyOf('.about-cta')).toContain('background: var(--elevated)')
    expect(bodyOf('.about-cta__inner', DESKTOP)).toContain('justify-content: space-between')
    expect(bodyOf('.about-cta__actions .ui-button')).toContain('width: 100%')
  })
})

describe('tokens', () => {
  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })

  it('tablet não tem regra própria, e o que só a antiga página usava saiu', () => {
    expect(css.includes(TABLET)).toBe(false)
    for (const gone of [
      'about-chip',
      'about-hero__milestones',
      'about-stack__link',
      'about-interests',
    ])
      expect(css, gone).not.toContain(gone)
  })
})
