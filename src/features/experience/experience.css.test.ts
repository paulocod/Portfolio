import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/features/experience/experience.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'
const REDUCE = '@media (prefers-reduced-motion: reduce)'
const HOVER = '@media (hover: hover)'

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

const topLevel = (): string => {
  let out = ''
  let depth = 0
  let inMedia = false
  for (let index = 0; index < css.length; index += 1) {
    if (css.startsWith('@media', index) && depth === 0) inMedia = true
    const char = css[index]
    if (!inMedia) out += char
    if (char === '{') depth += 1
    if (char === '}') {
      depth -= 1
      if (depth === 0 && inMedia) inMedia = false
    }
  }
  return out
}

const bodyOf = (selector: string, media?: string): string => {
  const source = media ? mediaBody(media) : topLevel()
  return [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2].replace(/\s+/g, ' ').replace(/\(\s/g, '(').replace(/\s\)/g, ')'))
    .join('\n')
}

describe('cabeçalho', () => {
  it('título de exibição, pontilhado só no desktop e botão de currículo', () => {
    expect(bodyOf('.experience-hero__title')).toContain('font-size: var(--fs-display-l)')
    expect(bodyOf('.experience-hero__dots')).toContain('display: none')
    expect(bodyOf('.experience-hero__dots', DESKTOP)).toContain('display: block')
    expect(bodyOf('.experience-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
  })
})

describe('linha do tempo', () => {
  it('o ano fica à esquerda da linha e a divisória começa à direita dela', () => {
    const role = bodyOf('.experience-role')
    expect(role).toContain('grid-template-columns: var(--when-col) var(--rail-col) minmax(0, 1fr)')
    expect(bodyOf('.experience-timeline')).toContain('--when-col: 60px')
    expect(bodyOf('.experience-timeline', DESKTOP)).toContain('--when-col: 130px')
    expect(bodyOf('.experience-role__when')).toContain('text-align: right')
    expect(bodyOf('.experience-role__when')).toContain('grid-column: 1')
    expect(bodyOf('.experience-role__details')).toContain('grid-column: 3')
    expect(bodyOf('.experience-role__details')).toMatch(
      /border-top:\s*var\(--bw\) solid var\(--divider\)/,
    )
  })

  it('o traço laranja desce de cima em 1800 ms e some em 75%', () => {
    const fill = bodyOf('.experience-timeline__fill')
    expect(fill).toContain('linear-gradient(180deg, var(--accent) 0%, var(--accent-clear) 75%)')
    expect(fill).toContain('transform-origin: top')
    expect(fill).toMatch(
      /animation:\s*experience-draw 1800ms cubic-bezier\(0\.2, 0\.7, 0\.2, 1\) 250ms both/,
    )
    expect(bodyOf('.experience-timeline__rail')).toMatch(
      /animation:\s*experience-draw 1100ms ease-out both/,
    )
    expect(css).toMatch(/@keyframes experience-draw\s*\{\s*from\s*\{\s*transform:\s*scaleY\(0\)/)
  })

  it('o ponto do cargo atual é laranja e pulsa a cada 2400 ms', () => {
    expect(bodyOf('.experience-role--current .experience-role__dot')).toContain(
      'background: var(--accent)',
    )
    expect(bodyOf('.experience-role--current .experience-role__dot')).toMatch(
      /animation:\s*experience-pulse 2400ms ease-out infinite/,
    )
    expect(css).toContain('@keyframes experience-pulse')
    expect(css).toContain('var(--accent-glow)')
  })

  it('no hover o ponto enche e cresce e o ano desliza 6 px, em 200 ms, só com hover', () => {
    expect(bodyOf('.experience-role__dot')).toContain(
      'transition: background 200ms ease-out, transform 200ms ease-out',
    )
    expect(bodyOf('.experience-role__year')).toContain(
      'transition: color 200ms ease-out, transform 200ms ease-out',
    )
    expect(bodyOf('.experience-role:hover .experience-role__dot', HOVER)).toContain(
      'transform: scale(1.15)',
    )
    expect(bodyOf('.experience-role:hover .experience-role__year', HOVER)).toContain(
      'transform: translateX(6px)',
    )
    expect(topLevel()).not.toContain(':hover')
  })
})

describe('linhas que abrem', () => {
  it('o summary não mostra o marcador nativo e o sinal troca de + para –', () => {
    expect(bodyOf('.experience-role__summary')).toContain('list-style: none')
    expect(bodyOf('.experience-role__summary::-webkit-details-marker')).toContain('display: none')
    expect(bodyOf('.experience-role__toggle::before')).toContain('content: "+"')
    expect(bodyOf('.experience-role__disclosure[open] .experience-role__toggle::before')).toContain(
      'content: "–"',
    )
  })

  it('o detalhe entra com fade e subida de 10 px em 420 ms', () => {
    expect(bodyOf('.experience-role__disclosure[open] + .experience-role__body')).toMatch(
      /animation:\s*experience-rise 420ms ease-out both/,
    )
    expect(css).toMatch(
      /@keyframes experience-rise\s*\{\s*from\s*\{\s*opacity:\s*0;\s*transform:\s*translateY\(10px\)/,
    )
  })

  it('no hover do cabeçalho só o botão Ver fica laranja, sem pintar a linha', () => {
    const toggle = bodyOf('.experience-role__summary:hover .experience-role__toggle', HOVER)
    expect(toggle).toContain('border-color: var(--accent)')
    expect(toggle).toContain('background: var(--accent)')
    expect(toggle).toContain('color: var(--on-accent)')
    expect(bodyOf('.experience-role__summary:hover', HOVER)).toBe('')
    expect(css).not.toMatch(/\.experience-role__(details|summary):hover\s*\{/)
  })

  it('o foco por teclado no cabeçalho também pinta o botão Ver', () => {
    const toggle = bodyOf('.experience-role__summary:focus-visible .experience-role__toggle')
    expect(toggle).toContain('background: var(--accent)')
    expect(toggle).toContain('color: var(--on-accent)')
  })

  it('o foco do summary tem anel visível', () => {
    expect(bodyOf('.experience-role__summary:focus-visible')).toMatch(
      /outline:\s*3px solid var\(--focus\)/,
    )
  })
})

describe('movimento parado', () => {
  const stopped = [
    '.experience-timeline__rail',
    '.experience-timeline__fill',
    '.experience-role--current .experience-role__dot',
    '.experience-role__disclosure[open] + .experience-role__body',
    '.experience-role__details[data-toggled][data-open] .experience-role__body',
  ]

  it.each(stopped)('%s não anima com reduzir movimento', (selector) => {
    expect(bodyOf(selector, REDUCE)).toContain('animation: none')
  })

  it.each(stopped)('%s não anima com a pausa do site', (selector) => {
    const paused = bodyOf(`html[data-motion="reduced"] ${selector}`)
    expect(paused).toContain('animation: none')
  })

  it('reduzir movimento e a pausa desligam as transições e o deslize do hover', () => {
    expect(bodyOf('.experience-role__dot', REDUCE)).toContain('transition: none')
    expect(bodyOf('.experience-role__year', REDUCE)).toContain('transition: none')
    expect(bodyOf('html[data-motion="reduced"] .experience-role__dot')).toContain(
      'transition: none',
    )
    expect(bodyOf('html[data-motion="reduced"] .experience-role__year')).toContain(
      'transition: none',
    )
  })
})

describe('tokens', () => {
  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })

  it('margens, respiros e intervalos vêm da escala de espaço', () => {
    for (const [, value] of css.matchAll(
      /(?:^|\s)(?:gap|row-gap|column-gap|padding[a-z-]*|margin[a-z-]*):\s*([^;]+);/g,
    )) {
      for (const part of value.split(/\s+/)) {
        expect(part).toMatch(/^(0|var\(--space-\d+\)|auto|-?var\(--page-margin\))$/)
      }
    }
  })
})

describe('botão magnético do currículo', () => {
  it('no celular o invólucro magnético ocupa a linha para o botão seguir com largura total', () => {
    expect(bodyOf('.experience-hero__inner > .magnetic')).toContain('display: block')
    expect(bodyOf('.experience-hero__inner > .magnetic > .magnetic__inner')).toContain(
      'display: block',
    )
    expect(bodyOf('.experience-hero__inner > .magnetic', DESKTOP)).toContain(
      'display: inline-block',
    )
  })
})
