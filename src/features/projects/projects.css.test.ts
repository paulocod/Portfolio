import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/features/projects/projects.css', 'utf8')

const TABLET = '@media (min-width: 768px)'
const DESKTOP = '@media (min-width: 1024px)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'
const HOVER = '@media (hover: hover)'

const bodyOf = (selector: string, media?: string): string => {
  const source = media
    ? (css.split(`${media} {`)[1] ?? '').split(/\n@media|\nhtml\[/)[0]
    : (css.split('@media')[0] ?? '')
  return [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')
}

describe('cabeçalho', () => {
  it('fundo pontilhado, borda estrutural e título na escala de display', () => {
    expect(bodyOf('.projects-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(bodyOf('.projects-hero')).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
    expect(bodyOf('.projects-hero__title')).toContain('font-size: var(--fs-display-l)')
  })

  it('o ponto laranja da etiqueta só aparece a partir do tablet, como no desenho', () => {
    expect(bodyOf('.projects-hero__dot')).toContain('display: none')
    const dot = bodyOf('.projects-hero__dot', TABLET)
    expect(dot).toContain('display: block')
    expect(dot).toContain('background: var(--accent)')
    expect(dot).toContain('width: 12px')
  })
})

describe('faixa de filtros', () => {
  it('tem a linha estrutural embaixo no desktop e chips que rolam no celular', () => {
    expect(bodyOf('.projects__band', TABLET)).toMatch(
      /border-bottom:\s*var\(--bw\) solid var\(--divider\)/,
    )
    expect(bodyOf('.projects__chips')).toContain('overflow-x: auto')
    expect(bodyOf('.projects__chips > .ui-chip')).toContain('flex: none')
  })

  it('a faixa dos chips deixa 8 px de folga para o anel de foco não ser cortado', () => {
    const chips = bodyOf('.projects__chips')
    expect(chips).toContain('padding: var(--space-2)')
    expect(chips).toContain('margin: calc(-1 * var(--space-2))')
  })

  it('a partir do tablet os chips não rolam, para o anel de foco não ser recortado', () => {
    const chips = bodyOf('.projects__chips', TABLET)
    expect(chips).toContain('overflow-x: visible')
    expect(chips).toContain('flex-wrap: wrap')
  })

  it('no celular não há botão de vista nem rótulo "Filtrar"; o contador aparece', () => {
    expect(bodyOf('.projects__view')).toContain('display: none')
    expect(bodyOf('.projects__label')).toContain('display: none')
    expect(bodyOf('.projects__count')).not.toContain('display: none')
  })

  it('a partir do tablet, o botão de vista e o rótulo aparecem e o contador sai', () => {
    expect(bodyOf('.projects__view', TABLET)).toContain('display: flex')
    expect(bodyOf('.projects__label', TABLET)).toContain('display: inline')
    expect(bodyOf('.projects__count', TABLET)).toContain('display: none')
  })
})

describe('vista no celular é sempre lista', () => {
  it('a grade não aparece no celular, e a lista compacta só aparece nele', () => {
    expect(bodyOf('.projects__grid-view')).toContain('display: none')
    expect(bodyOf('.projects__grid-view', TABLET)).toContain('display: flex')
    expect(bodyOf('.projects__list--compact', TABLET)).toContain('display: none')
  })
})

describe('grade', () => {
  it('cartões em 2 colunas a partir do tablet, sem marcador', () => {
    expect(bodyOf('.projects__grid')).toContain('list-style: none')
    expect(bodyOf('.projects__grid', TABLET)).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
  })

  it('o cartão é superfície com borda de 2 px e sombra dura', () => {
    const card = bodyOf('.project-card')
    expect(card).toContain('background: var(--surface)')
    expect(card).toMatch(/border:\s*var\(--bw\) solid var\(--divider\)/)
    expect(card).toContain('box-shadow: var(--shadow-2)')
  })

  it('o open source tem borda tracejada de controle', () => {
    expect(bodyOf('.project-card--open')).toContain('border: var(--bw) dashed var(--border);')
  })

  it('o hover só vale em aparelho com hover, e o foco tem anel de 3 px', () => {
    expect(css.split(HOVER)[0]).not.toMatch(/\.project-card:hover|\.project-row:hover/)
    const ring = bodyOf('a.project-card:focus-visible')
    expect(ring).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })
})

describe('destaque', () => {
  it('a partir do tablet, figura e texto casam com as duas colunas e o gap da grade de baixo', () => {
    const grid = bodyOf('.projects__grid')
    const gap = /gap:\s*(var\(--space-\d\))/.exec(grid)?.[1]
    expect(gap).toBeDefined()
    const featured = bodyOf('.project-card--featured', TABLET)
    expect(featured).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(featured).toContain(`column-gap: ${gap}`)
    expect(bodyOf('.project-card--featured', DESKTOP)).not.toContain('grid-template-columns')
    expect(bodyOf('.project-card__media', TABLET)).toContain(
      'border-right: var(--bw) solid var(--divider)',
    )
    expect(bodyOf('.project-card__media', TABLET)).toContain('border-bottom: 0')
  })

  it('o texto do destaque começa na mesma distância da borda que o texto do cartão de baixo', () => {
    const cardPadding = /padding:\s*(var\(--space-\d\))/.exec(bodyOf('.project-card'))?.[1]
    const body = bodyOf('.project-card__body', TABLET)
    expect(body).toContain(`padding: ${cardPadding}`)
    expect(body).toContain('border-left: var(--bw) solid transparent')
  })

  it('a figura reserva o espaço: 380 px de altura mínima, fundo elevado', () => {
    const media = bodyOf('.project-card__media')
    expect(media).toContain('min-height: 380px')
    expect(media).toContain('background: var(--elevated)')
    expect(media).toContain('position: relative')
  })

  it('o desenho fica num quadrado de 44 px no canto superior direito', () => {
    const wire = bodyOf('.project-card__wire')
    expect(wire).toContain('position: absolute')
    expect(wire).toContain('top: var(--space-3)')
    expect(wire).toContain('right: var(--space-3)')
    expect(wire).toContain('width: 44px')
    expect(wire).toContain('height: 44px')
    expect(wire).toMatch(/border:\s*var\(--bw\) solid var\(--divider\)/)
    expect(wire).toContain('background: var(--bg)')
  })

  it('o rótulo de destaque é laranja e o título é o maior da página depois do h1', () => {
    expect(bodyOf('.project-card__label')).toContain('color: var(--accent-text)')
    expect(bodyOf('.project-card--featured .project-card__title', DESKTOP)).toContain(
      'font-size: 3.25rem',
    )
  })
})

describe('lista', () => {
  it('linhas finas com borda em cima e a última fechada embaixo', () => {
    expect(bodyOf('.project-row')).toMatch(/border-top:\s*var\(--bw\) solid var\(--divider\)/)
    expect(bodyOf('.projects__list')).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
  })

  it('no desktop, ano, título, etiquetas, tipo e seta numa linha de 96 px', () => {
    const row = bodyOf('.project-row', DESKTOP)
    expect(row).toContain('grid-template-columns: 100px minmax(0, 1fr) 260px 120px 44px')
    expect(row).toContain('min-height: 96px')
  })

  it('no hover só o botão Ver fica laranja, como o cursor Ver do grid; a linha ganha só um fundo elevado', () => {
    const row = bodyOf('.project-row:hover', HOVER)
    expect(row).not.toContain('var(--accent)')
    expect(row).not.toContain('var(--on-accent)')
    expect(row).toContain('background: var(--elevated)')
    const arrow = bodyOf('.project-row:hover .project-row__arrow', HOVER)
    expect(arrow).toContain('background: var(--accent)')
    expect(arrow).toContain('border-color: var(--accent)')
    expect(arrow).toContain('color: var(--on-accent)')
    expect(css).not.toMatch(/\.project-row:hover \.project-row__(meta|tags)/)
  })

  it('o foco por teclado repete o hover: anel de foco na linha e o botão Ver laranja', () => {
    const focus = bodyOf('.project-row:focus-visible')
    expect(focus).not.toContain('var(--accent)')
    expect(focus).toMatch(/outline:\s*3px solid var\(--focus\)/)
    const arrow = bodyOf('.project-row:focus-visible .project-row__arrow')
    expect(arrow).toContain('background: var(--accent)')
    expect(arrow).toContain('color: var(--on-accent)')
  })
})

describe('bloco final', () => {
  it('fundo elevado com a linha estrutural em cima', () => {
    const cta = bodyOf('.projects-cta')
    expect(cta).toContain('background: var(--elevated)')
    expect(cta).toMatch(/border-top:\s*var\(--bw\) solid var\(--divider\)/)
    expect(bodyOf('.projects-cta__title')).toContain('font-size: var(--fs-h1)')
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento e a pausa do site desligam deslocamentos', () => {
    const reduced = (css.split(`${REDUCED} {`)[1] ?? '').split(/\n@media|\nhtml\[/)[0]
    expect(reduced).toContain('transition: none')
    expect(reduced).toContain('transform: none')
    const paused =
      /html\[data-motion="reduced"\] \.project-card:hover\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(paused).toContain('transition: none')
    expect(paused).toContain('transform: none')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })

  it('padding, margin e gap só com a escala de espaço', () => {
    for (const [, prop, value] of css.matchAll(
      /\b(padding(?:-[a-z]+)*|margin(?:-[a-z]+)*|gap|row-gap|column-gap):\s*([^;]+);/g,
    )) {
      expect(value, `${prop}: ${value}`).toMatch(
        /^(0|auto|(calc\(-1 \* )?var\(--space-\d+\)\)?|\s)+$/,
      )
    }
  })
})

describe('texto ampliado', () => {
  it('o card encolhe dentro do item flex em vez de vazar da grade', () => {
    expect(bodyOf('.project-card')).toContain('min-width: 0')
  })
})

describe('botão magnético do Escrever', () => {
  it('no celular o invólucro magnético ocupa a linha para o botão seguir com largura total', () => {
    expect(bodyOf('.projects-cta__inner > .magnetic')).toContain('display: block')
    expect(bodyOf('.projects-cta__inner > .magnetic > .magnetic__inner')).toContain(
      'display: block',
    )
    expect(bodyOf('.projects-cta__inner > .magnetic', TABLET)).toContain('display: inline-block')
  })
})
