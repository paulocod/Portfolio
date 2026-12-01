import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/projects/projects.css', 'utf8')

const TABLET = '@media (min-width: 768px)'
const DESKTOP = '@media (min-width: 1024px)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'

const HOVER = '@media (hover: hover)'

const REDUCED_WIDE = '@media (prefers-reduced-motion: reduce) and (min-width: 1024px)'

const bodyOf = (selector: string, media?: string): string => {
  const source = media ? (css.split(media)[1] ?? '') : (css.split('@media')[0] ?? '')
  return [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')
}

describe('grade de cards', () => {
  it('1 coluna no mobile, 2 no tablet e 3 no desktop', () => {
    expect(bodyOf('.projects__grid')).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(bodyOf('.projects__grid', TABLET)).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
    expect(bodyOf('.projects__grid', DESKTOP)).toContain(
      'grid-template-columns: repeat(3, minmax(0, 1fr))',
    )
  })

  it('o intervalo é de 24 px no mobile e de 32 px no desktop, pela escala', () => {
    expect(bodyOf('.projects__grid')).toContain('gap: var(--space-4)')
    expect(bodyOf('.projects__grid', DESKTOP)).toContain('gap: var(--space-5)')
  })

  it('a lista não tem marcador nem recuo, e ocupa o contêiner inteiro', () => {
    const grid = bodyOf('.projects__grid')
    expect(grid).toContain('list-style: none')
    expect(grid).toContain('padding: 0')
    expect(grid).not.toMatch(/padding:\s*0 6px/)
    expect(bodyOf('.projects__grid', DESKTOP)).not.toContain('padding')
  })
})

describe('faixa de filtros', () => {
  it('ocupa a largura toda, com a linha estrutural embaixo', () => {
    expect(bodyOf('.projects__band')).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
    expect(bodyOf('.projects__band', DESKTOP)).toContain('min-height: 88px')
  })

  it('no celular, os chips ficam numa faixa só que rola na horizontal, sem quebrar', () => {
    const chips = bodyOf('.projects__chips')
    expect(chips).toContain('flex-wrap: nowrap')
    expect(chips).toContain('overflow-x: auto')
    expect(bodyOf('.projects__chips > .ui-chip')).toContain('flex: none')
    expect(bodyOf('.projects__filters')).toContain('width: 100%')
  })

  it('no celular, o contador e o botão de vista dividem a linha de baixo', () => {
    const meta = bodyOf('.projects__meta')
    expect(meta).toContain('width: 100%')
    expect(meta).toContain('justify-content: space-between')
  })

  it('no desktop, chips à esquerda e contador com a vista à direita, numa linha', () => {
    expect(bodyOf('.projects__bar', DESKTOP)).toContain('flex-wrap: nowrap')
    expect(bodyOf('.projects__filters', DESKTOP)).toContain('width: auto')
    expect(bodyOf('.projects__meta', DESKTOP)).toContain('width: auto')
    expect(bodyOf('.projects__chips', DESKTOP)).toContain('overflow-x: visible')
  })
})

describe('card', () => {
  it('é um bloco de superfície, com borda de 2 px e sombra dura de 5 px no mobile e 6 px no desktop', () => {
    const card = bodyOf('.project-card')
    expect(card).toContain('background: var(--surface)')
    expect(card).toMatch(/border:\s*2px solid var\(--text\)/)
    expect(card).toContain('box-shadow: 5px 5px 0 var(--divider)')
    expect(card).toContain('padding: var(--space-4)')
    expect(card).toContain('gap: var(--space-3)')
    expect(bodyOf('.project-card', DESKTOP)).toContain('box-shadow: 6px 6px 0 var(--divider)')
    expect(bodyOf('.project-card', DESKTOP)).toContain('min-height: 440px')
  })

  it('no hover e no foco sobe 4 px e a sombra de 10 px vira laranja', () => {
    const focus = bodyOf('.project-card:focus-visible')
    expect(focus).toContain('transform: translate(-4px, -4px)')
    expect(focus).toContain('box-shadow: 10px 10px 0 var(--accent)')
    const hover = bodyOf('.project-card:hover', HOVER)
    expect(hover).toContain('transform: translate(-4px, -4px)')
    expect(hover).toContain('box-shadow: 10px 10px 0 var(--accent)')
  })

  it('o hover só vale em aparelho com hover, para não ficar preso no toque', () => {
    expect(css).toContain(HOVER)
    expect(css.split(HOVER)[0]).not.toMatch(/\.project-card:hover/)
    expect(css.split(HOVER)[0]).not.toMatch(/\.projects-cta__button:hover/)
  })

  it('o foco por teclado tem anel de 3 px na cor de foco', () => {
    const ring = bodyOf('.project-card:focus-visible')
    expect(ring).toMatch(/outline:\s*3px solid var\(--focus\)/)
    expect(ring).toContain('outline-offset: 3px')
  })

  it('a transição é de 160 ms e o texto de chamada vira laranja no hover', () => {
    expect(bodyOf('.project-card')).toMatch(/transition:[^;]*160ms ease-out/)
    expect(bodyOf('.project-card:hover .project-card__cta', HOVER)).toContain(
      'color: var(--accent-text)',
    )
    expect(bodyOf('.project-card:focus-visible .project-card__cta')).toContain(
      'color: var(--accent-text)',
    )
  })

  it('o título sobe de 30 para 36 px e o texto de 14 para 15 px', () => {
    expect(bodyOf('.project-card__title')).toContain('font-size: 1.875rem')
    expect(bodyOf('.project-card__title', TABLET)).toContain('font-size: 2.25rem')
    expect(bodyOf('.project-card__title')).toContain('letter-spacing: -0.03em')
    expect(bodyOf('.project-card__text')).toContain('font-size: 0.875rem')
    expect(bodyOf('.project-card__text', TABLET)).toContain('font-size: 0.9375rem')
    expect(bodyOf('.project-card__text')).toContain('font-family: var(--font-body)')
  })

  it('o card de open source tem borda tracejada, sem sombra em nenhuma largura, e selo azul', () => {
    const open = bodyOf('.project-card--open')
    expect(open).toMatch(/border:\s*var\(--bw\) dashed var\(--border\)/)
    expect(open).toContain('box-shadow: none')
    expect(bodyOf('.project-card--open', DESKTOP)).toContain('box-shadow: none')
    expect(bodyOf('.project-card__badge')).toContain('background: var(--secondary)')
  })

  it('as etiquetas vêm do Tag de src/ui, sem estilo próprio da página', () => {
    expect(css).not.toContain('.project-card__tag ')
    expect(bodyOf('.project-card__tags')).toContain('gap: var(--space-2)')
  })
})

describe('wireframe', () => {
  it('tem 44 px no mobile, 56 px no desktop e fica laranja no hover e no foco do card', () => {
    expect(bodyOf('.wireframe')).toContain('width: 44px')
    expect(bodyOf('.wireframe', DESKTOP)).toContain('width: 56px')
    expect(bodyOf('.project-card:hover .wireframe', HOVER)).toContain('color: var(--accent)')
    expect(bodyOf('.project-card:focus-visible .wireframe')).toContain('color: var(--accent)')
  })
})

describe('vista em lista', () => {
  it('a partir do tablet, índice e selo empilham na coluna da esquerda, sem espremer o selo', () => {
    const top = bodyOf('.project-card--row .project-card__top', TABLET)
    expect(top).toContain('flex-direction: column')
    expect(top).toContain('align-items: flex-start')
    expect(top).toContain('gap: var(--space-2)')
  })
})

describe('destaque', () => {
  it('a moldura reserva o espaço pela proporção, com borda, e não depende do conteúdo para ter altura', () => {
    const media = bodyOf('.project-card__media')
    expect(media).toContain('aspect-ratio: 4 / 3')
    expect(media).toMatch(/border:\s*var\(--bw\) solid var\(--divider\)/)
    expect(media).toContain('background: var(--elevated)')
    expect(media).toContain('overflow: hidden')
    expect(media).toContain('color: var(--text-2)')
  })

  it('o desenho ocupa a moldura', () => {
    const wire = bodyOf('.project-card__media .wireframe')
    expect(wire).toContain('width: 50%')
    expect(wire).toContain('height: 100%')
  })

  it('no desktop, texto à esquerda e moldura à direita, na largura inteira', () => {
    const featured = bodyOf('.project-card--featured', DESKTOP)
    expect(featured).toContain('display: grid')
    expect(featured).toContain('grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)')
    expect(bodyOf('.project-card--featured .project-card__media', DESKTOP)).toContain(
      'grid-area: media',
    )
  })
})

describe('cabeçalho da página', () => {
  it('o título sobe de 72 para 200 px, com entrelinha 0,82 e -0,06em', () => {
    const title = bodyOf('.projects-hero__title')
    expect(title).toContain('letter-spacing: -0.06em')
    expect(title).toContain('line-height: 0.84')
    expect(bodyOf('.projects-hero__title', DESKTOP)).toContain('line-height: 0.82')
    expect(title).toMatch(/font-size:\s*min\(clamp\(4\.5rem,[^;]*12\.5rem\),\s*19vw\)/)
  })

  it('tem fundo pontilhado, borda de 2 px e 360 px de altura no desktop', () => {
    expect(bodyOf('.projects-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(bodyOf('.projects-hero')).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.projects-hero', DESKTOP)).toContain('min-height: 360px')
  })

  it('pinta o fundo e o texto do tema', () => {
    const hero = bodyOf('.projects-hero')
    expect(hero).toContain('background: var(--bg)')
    expect(hero).toContain('color: var(--text)')
  })
})

describe('bloco final', () => {
  const BUTTON = '.projects-cta .projects-cta__button'

  it('é invertido, com título de 44 e 64 px e botão de 56 px com sombra laranja', () => {
    const cta = bodyOf('.projects-cta')
    expect(cta).toContain('background: var(--text)')
    expect(cta).toContain('color: var(--bg)')
    expect(bodyOf('.projects-cta__title')).toContain('font-size: 2.75rem')
    expect(bodyOf('.projects-cta__title', DESKTOP)).toContain('font-size: 4rem')
    const button = bodyOf(BUTTON)
    expect(button).toContain('min-height: 56px')
    expect(button).toContain('box-shadow: 4px 4px 0 var(--accent)')
    expect(button).not.toContain('border-color')
    expect(cta).not.toContain('border-block')
    expect(button).toContain('background: var(--bg)')
    expect(button).toContain('color: var(--text)')
  })

  it('o anel de foco do botão contrasta com o fundo invertido', () => {
    expect(bodyOf(`${BUTTON}:focus-visible`)).toContain('outline-color: var(--bg)')
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento desliga transições e deslocamentos', () => {
    const reduce = css.split(REDUCED)[1] ?? ''
    expect(reduce).toContain('transition: none')
    expect(reduce).toContain('transform: none')
  })

  it('reduzir movimento mantém a sombra do tamanho de repouso e só troca a cor', () => {
    const reduce = (css.split(`${REDUCED} {`)[1] ?? '').split('@media')[0]
    expect(reduce).toContain('box-shadow: 5px 5px 0 var(--accent)')
    expect(css.split(`${REDUCED_WIDE} {`)[1] ?? '').toContain('box-shadow: 6px 6px 0 var(--accent)')
  })

  it('com as animações pausadas pelo botão do site, o card não se desloca', () => {
    const paused = (css.split('html[data-motion="reduced"] .project-card:hover')[1] ?? '').split(
      '}',
    )[0]
    expect(css).toMatch(
      /html\[data-motion="reduced"\] \.project-card:hover,\s*html\[data-motion="reduced"\] \.project-card:focus-visible \{/,
    )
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
