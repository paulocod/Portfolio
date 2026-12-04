import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/features/case/case.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'
const HOVER = '@media (hover: hover)'
const DESKTOP_HOVER = '@media (min-width: 1024px) and (hover: hover)'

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
  it('o caso pinta o fundo e o texto do tema', () => {
    const body = bodyOf('.case')
    expect(body).toContain('background: var(--bg)')
    expect(body).toContain('color: var(--text)')
  })
})

describe('título simples', () => {
  it('é texto em maiúsculas, sem extrusão, sem giro e sem contorno', () => {
    const title = bodyOf('.case__title')
    expect(title).toContain('text-transform: uppercase')
    expect(title).toContain('overflow-wrap: anywhere')
    expect(css).not.toContain('text-shadow')
    expect(css).not.toContain('rotateY')
    expect(css).not.toContain('--case-turn')
    expect(css).not.toContain('-webkit-text-stroke')
  })
})

describe('índice lateral', () => {
  it('no mobile não há índice nem tags; só a volta para a lista', () => {
    expect(bodyOf('.case-nav')).toContain('display: none')
    expect(bodyOf('.case__tags')).toContain('display: none')
    expect(bodyOf('.case__back')).not.toContain('display: none')
  })

  it('no desktop são duas colunas, 240 px de índice e o conteúdo, e o índice fica preso ao topo', () => {
    expect(bodyOf('.case__layout', DESKTOP)).toContain(
      'grid-template-columns: 240px minmax(0, 1fr)',
    )
    const aside = bodyOf('.case__aside', DESKTOP)
    expect(aside).toContain('position: sticky')
    expect(aside).toContain('top: var(--space-4)')
    expect(aside).toContain('align-self: start')
    expect(bodyOf('.case-nav', DESKTOP)).toContain('display: flex')
    expect(bodyOf('.case__tags', DESKTOP)).toContain('display: flex')
  })

  it('a seção ativa tem borda laranja à esquerda e texto principal; as outras, texto secundário', () => {
    expect(bodyOf('.case-nav__link')).toContain('border-left: var(--bw) solid transparent')
    expect(bodyOf('.case-nav__link')).toContain('color: var(--text-2)')
    const active = bodyOf('.case-nav__link[aria-current="location"]')
    expect(active).toContain('border-left-color: var(--accent)')
    expect(active).toContain('color: var(--text)')
    expect(css).not.toContain('.case-nav__number')
  })
})

describe('faixa de fatos e figura', () => {
  it('a faixa tem duas colunas no mobile e quatro no desktop', () => {
    expect(bodyOf('.case-facts')).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(bodyOf('.case-facts', DESKTOP)).toContain(
      'grid-template-columns: repeat(4, minmax(0, 1fr))',
    )
  })

  it('a moldura reserva a altura: 220 px no mobile e 400 px no desktop', () => {
    expect(bodyOf('.case-figure__frame')).toContain('height: 220px')
    expect(bodyOf('.case-figure__frame', DESKTOP)).toContain('height: 400px')
  })
})

describe('anterior e próximo', () => {
  it('ficam na mesma linha também no mobile, como dois cartões', () => {
    expect(bodyOf('.case-pager')).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(bodyOf('.case-pager__long')).toContain('display: none')
  })

  it('no desktop ficam nas pontas da mesma linha, o próximo como botão laranja', () => {
    const pager = bodyOf('.case-pager', DESKTOP)
    expect(pager).toContain('display: flex')
    expect(pager).toContain('justify-content: space-between')
    expect(bodyOf('.case-pager__short', DESKTOP)).toContain('display: none')
    const next = bodyOf('.case-pager__link--next', DESKTOP)
    expect(next).toContain('background: var(--accent)')
    expect(next).toContain('color: var(--on-accent)')
    expect(next).toContain('box-shadow: var(--shadow-2)')
    expect(bodyOf('.case-pager__name', DESKTOP)).toContain('clip-path: inset(50%)')
  })

  it('no desktop anterior e próximo são botões do mesmo tamanho com contorno quadrado', () => {
    const both = bodyOf('.case-pager__link', DESKTOP)
    expect(both).toContain('min-height: 52px')
    expect(both).toContain('padding: 0 var(--space-4)')
    expect(both).toContain('border-radius: var(--radius-0)')
    expect(both).not.toContain('border: 0')
    const previous = bodyOf('.case-pager__link--previous', DESKTOP)
    expect(previous).toContain('border: var(--bw) solid var(--border)')
    expect(previous).toContain('background: var(--surface)')
    expect(previous).toContain('box-shadow: var(--shadow-2)')
    expect(bodyOf('.case-pager__link--previous:hover', DESKTOP_HOVER)).toContain(
      'transform: translate(-4px, -4px)',
    )
    expect(bodyOf('.case-pager__link--previous:hover', REDUCED)).toContain('transform: none')
    const next = bodyOf('.case-pager__link--next', DESKTOP)
    expect(next).toContain('border: var(--bw) solid var(--accent)')
  })

  it('o botão só se desloca com movimento permitido', () => {
    expect(bodyOf('.case-pager__link--next:hover', HOVER)).toBe('')
    expect(bodyOf('.case-pager__link--next:hover', DESKTOP_HOVER)).toContain(
      'transform: translate(-4px, -4px)',
    )
    expect(mediaBody(DESKTOP_HOVER)).not.toBe('')
    expect(bodyOf('.case-pager__link--next', REDUCED)).toContain('transition: none')
    expect(bodyOf('.case-pager__link--next:hover', REDUCED)).toContain('transform: none')
    expect(bodyOf('html[data-motion="reduced"] .case-pager__link--next:hover')).toContain(
      'transform: none',
    )
  })
})

describe('tokens', () => {
  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})

describe('títulos de seção com fonte ampliada', () => {
  it('a palavra do título quebra dentro da linha flex em vez de vazar', () => {
    const rule = /\n\.case-section__title \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(rule).toContain('overflow-wrap: anywhere')
  })
})

describe('número da seção com o título quebrando', () => {
  it('o número não encolhe nem quebra em duas linhas', () => {
    const rule = /\n\.case-section__number \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(rule).toContain('flex-shrink: 0')
    expect(rule).toContain('white-space: nowrap')
  })
})
