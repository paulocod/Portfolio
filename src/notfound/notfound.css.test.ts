import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/notfound/notfound.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'
const WIDE = '@media (min-width: 1280px)'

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

describe('seção', () => {
  it('pinta o fundo e o texto do tema, corta o que sobra e ocupa a tela abaixo do cabeçalho no desktop', () => {
    const section = bodyOf('.notfound')
    expect(section).toContain('background: var(--bg)')
    expect(section).toContain('color: var(--text)')
    expect(section).toContain('overflow: hidden')
    expect(bodyOf('.notfound', DESKTOP)).toContain('min-height: 788px')
  })

  it('o fundo pontilhado tem 24 px e 40% de opacidade', () => {
    const dots = bodyOf('.notfound__dots')
    expect(dots).toContain('radial-gradient(circle, var(--divider) 1px, transparent 1.5px)')
    expect(dots).toContain('background-size: 24px 24px')
    expect(dots).toContain('opacity: 0.4')
  })

  it('o sol tem 420 px a partir de 1280 px, ancorado ao contêiner de 1440, e atrás do texto', () => {
    const sun = bodyOf('.notfound__sun', WIDE)
    expect(sun).toContain('width: 420px')
    expect(sun).toContain('top: 130px')
    expect(sun).toContain('right: max(120px, calc((100% - 1440px) / 2 + 120px))')
    expect(bodyOf('.notfound__sun')).toContain('fill: var(--accent)')
    expect(bodyOf('.notfound__sun')).toContain('pointer-events: none')
    expect(bodyOf('.notfound__inner')).toContain('position: relative')
    expect(bodyOf('.notfound__inner')).toContain('z-index: 1')
  })

  it('o wireframe tem 288 px a partir de 1280 px, à direita do texto, e 120 px antes disso', () => {
    const wire = bodyOf('.notfound__wireframe', WIDE)
    expect(wire).toContain('width: 288px')
    expect(wire).toContain('top: 196px')
    expect(wire).toContain('right: max(150px, calc((100% - 1440px) / 2 + 150px))')
    expect(bodyOf('.notfound__wireframe')).toContain('width: 120px')
    expect(bodyOf('.notfound__wireframe .wireframe')).toContain('width: 100%')
  })
})

describe('sem sobreposição antes de 1280 px', () => {
  it('o sol e o wireframe ficam no canto de cima e o texto começa abaixo deles', () => {
    const sun = bodyOf('.notfound__sun')
    expect(sun).toContain('top: -50px')
    expect(sun).toContain('width: 180px')
    expect(bodyOf('.notfound__wireframe')).toContain('top: 20px')
    expect(bodyOf('.notfound__inner')).toContain('padding-block: 152px 64px')
  })

  it('a composição do desktop não vale entre 1024 e 1279 px', () => {
    expect(bodyOf('.notfound__sun', DESKTOP)).toBe('')
    expect(bodyOf('.notfound__wireframe', DESKTOP)).toBe('')
  })
})

describe('texto', () => {
  it('o 404 sobe de 128 para 360 px, com entrelinha 0,85 e -0,02em, e tem extrusão laranja no desktop', () => {
    const numeral = bodyOf('.notfound__numeral')
    expect(numeral).toContain('line-height: 0.85')
    expect(numeral).toContain('letter-spacing: -0.02em')
    expect(numeral).toMatch(/font-size:\s*min\(clamp\(8rem,[^;]*22\.5rem\),\s*38vw\)/)
    expect(numeral).toContain('3px 3px 0 var(--accent)')
    const wide = bodyOf('.notfound__numeral', DESKTOP)
    expect(wide).toContain('2px 2px 0 var(--accent)')
    expect(wide).toContain('12px 12px 0 var(--accent)')
  })

  it('o título tem 32 px no mobile e 44 px no desktop, com entrelinha 1 e -0,03em', () => {
    const title = bodyOf('.notfound__title')
    expect(title).toContain('font-size: 2rem')
    expect(title).toContain('letter-spacing: -0.03em')
    expect(title).toContain('line-height: 1')
    expect(bodyOf('.notfound__title', DESKTOP)).toContain('font-size: 2.75rem')
    expect(bodyOf('.notfound__title', DESKTOP)).toContain('max-width: 640px')
  })

  it('o apoio tem 15 px no mobile e 17 px no desktop, com no máximo 520 px', () => {
    expect(bodyOf('.notfound__lead')).toContain('font-size: 0.9375rem')
    expect(bodyOf('.notfound__lead', DESKTOP)).toContain('font-size: 1.0625rem')
    expect(bodyOf('.notfound__lead', DESKTOP)).toContain('max-width: 520px')
  })

  it('a etiqueta é mono de 11 px, e 12 px no desktop', () => {
    expect(bodyOf('.notfound__eyebrow')).toContain('font-size: 0.6875rem')
    expect(bodyOf('.notfound__eyebrow', DESKTOP)).toContain('font-size: 0.75rem')
  })
})

describe('botões', () => {
  it('têm 8 px entre o texto e a seta, porque o espaço colapsa dentro de um flex', () => {
    expect(bodyOf('.notfound__button')).toContain('gap: 8px')
  })

  it('têm 52 px, borda de 2 px e sombra dura de 5 px; o principal é laranja e o secundário contornado', () => {
    const button = bodyOf('.notfound__button')
    expect(button).toContain('min-height: 52px')
    expect(button).toContain('box-shadow: 5px 5px 0')
    expect(bodyOf('.notfound__button--primary')).toContain('background: var(--accent)')
    expect(bodyOf('.notfound__button--primary')).toContain('color: var(--on-accent)')
    expect(bodyOf('.notfound__button--primary')).toContain('box-shadow: 5px 5px 0 var(--text)')
    expect(button).toMatch(/border:\s*2px solid var\(--text\)/)
    expect(button).toContain('box-shadow: 5px 5px 0 var(--divider)')
    expect(bodyOf('.notfound__button--secondary')).toContain('background: var(--bg)')
  })

  it('ficam em coluna e de largura total no mobile e em fila com 20 px no desktop', () => {
    expect(bodyOf('.notfound__actions')).toContain('flex-direction: column')
    expect(bodyOf('.notfound__actions', DESKTOP)).toContain('flex-direction: row')
    expect(bodyOf('.notfound__actions', DESKTOP)).toContain('gap: 20px')
  })

  it('o foco tem anel de 3 px na cor de foco e o hover só vale com hover', () => {
    const ring = bodyOf('.notfound__button:focus-visible')
    expect(ring).toMatch(/outline:\s*3px solid var\(--focus\)/)
    expect(ring).toContain('outline-offset: 3px')
    expect(css.split('@media (hover: hover)')[0]).not.toMatch(/\.notfound__button:hover/)
    expect(bodyOf('.notfound__button:hover', '@media (hover: hover)')).toContain(
      'transform: translate(-3px, -3px)',
    )
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento desliga a transição e o deslocamento', () => {
    const reduce = mediaBody('@media (prefers-reduced-motion: reduce)')
    expect(reduce).toContain('transition: none')
    expect(reduce).toContain('transform: none')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
