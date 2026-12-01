import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/notfound/notfound.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'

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
  it('pinta o fundo e o texto do tema, corta o que sobra e tem 640 px no mobile e 760 px no desktop', () => {
    const section = bodyOf('.notfound')
    expect(section).toContain('background: var(--bg)')
    expect(section).toContain('color: var(--text)')
    expect(section).toContain('overflow: hidden')
    expect(section).toContain('min-height: 640px')
    expect(bodyOf('.notfound', DESKTOP)).toContain('min-height: 760px')
  })

  it('o fundo pontilhado tem 24 px e 60% de opacidade, na cor das linhas', () => {
    const dots = bodyOf('.notfound__dots')
    expect(dots).toContain('radial-gradient(circle, var(--divider) 1px, transparent 1.5px)')
    expect(dots).toContain('background-size: 24px 24px')
    expect(dots).toContain('opacity: 0.6')
  })

  it('no mobile a órbita tem 260 px, sai pela direita e mostra o wireframe centrado no círculo', () => {
    const orbit = bodyOf('.notfound__orbit')
    expect(orbit).toContain('width: 260px')
    expect(orbit).toContain('top: 60px')
    expect(orbit).toContain('right: -70px')
    expect(orbit).toContain('pointer-events: none')
    const wire = bodyOf('.notfound__wireframe')
    expect(wire).not.toContain('display: none')
    expect(wire).toContain('position: absolute')
    expect(wire).toContain('inset: 15%')
    expect(bodyOf('.notfound__sun')).toContain('fill: var(--accent)')
  })

  it('no desktop a órbita chega a 420 px, ancorada ao contêiner de 1440, com o wireframe centrado no círculo', () => {
    const orbit = bodyOf('.notfound__orbit', DESKTOP)
    expect(orbit).toContain('width: clamp(260px, 29.17vw, 420px)')
    expect(orbit).toContain('top: 90px')
    expect(orbit).toContain('right: max(60px, calc((100% - 1440px) / 2 + 60px))')
    expect(bodyOf('.notfound__wireframe', DESKTOP)).toBe('')
    expect(bodyOf('.notfound__wireframe .wireframe')).toContain('width: 100%')
  })

  it('o traço do wireframe engrossa na escala do círculo, como no desenho', () => {
    expect(bodyOf('.notfound__wireframe .wireframe path')).toBe('')
    expect(bodyOf('.notfound__wireframe .wireframe path', DESKTOP)).toContain('stroke-width: 3.5px')
  })

  it('o texto fica acima da órbita', () => {
    expect(bodyOf('.notfound__inner')).toContain('position: relative')
    expect(bodyOf('.notfound__inner')).toContain('z-index: 1')
  })
})

describe('texto', () => {
  it('o 404 é Rubik Glitch plano, de 150 px no mobile a 360 px no desktop', () => {
    const numeral = bodyOf('.notfound__numeral')
    expect(numeral).toContain('font-family: var(--font-glitch)')
    expect(numeral).toContain('font-size: 9.375rem')
    expect(numeral).toContain('line-height: 0.85')
    expect(numeral).toContain('letter-spacing: -0.02em')
    expect(bodyOf('.notfound__numeral', DESKTOP)).toContain('font-size: min(22.5rem, 25vw)')
    expect(css).not.toContain('text-shadow')
  })

  it('o título tem 36 px no mobile e 44 px no desktop, até 640 px de largura', () => {
    const title = bodyOf('.notfound__title')
    expect(title).toContain('font-family: var(--font-display)')
    expect(title).toContain('font-size: 2.25rem')
    expect(title).toContain('letter-spacing: -0.04em')
    const wide = bodyOf('.notfound__title', DESKTOP)
    expect(wide).toContain('font-size: 2.75rem')
    expect(wide).toContain('max-width: 640px')
  })

  it('o apoio tem 19 px, entrelinha 1,7 e até 520 px no desktop', () => {
    const lead = bodyOf('.notfound__lead')
    expect(lead).toContain('font-size: 1.1875rem')
    expect(lead).toContain('line-height: 1.7')
    expect(lead).toContain('color: var(--text-2)')
    expect(bodyOf('.notfound__lead', DESKTOP)).toContain('max-width: 520px')
  })

  it('a repetição da etiqueta em outro idioma só aparece no desktop', () => {
    expect(bodyOf('.notfound__eyebrow-alt')).toContain('display: none')
    expect(bodyOf('.notfound__eyebrow-alt', DESKTOP)).toContain('display: inline')
  })
})

describe('ações', () => {
  it('ficam lado a lado e quebram linha quando não cabem', () => {
    const actions = bodyOf('.notfound__actions')
    expect(actions).toContain('display: flex')
    expect(actions).toContain('flex-wrap: wrap')
    expect(actions).toContain('align-items: center')
  })

  it('o link da Home é mono, maiúsculo e sublinhado pela borda laranja, como o "ou fale comigo" do hero', () => {
    const home = bodyOf('.notfound__home')
    expect(home).toContain('font-family: var(--font-mono)')
    expect(home).toContain('font-weight: 700')
    expect(home).toContain('font-size: 0.8125rem')
    expect(home).toContain('text-transform: uppercase')
    expect(home).toContain('letter-spacing: var(--ls-button)')
    expect(home).toContain('color: var(--text)')
    expect(home).toContain('text-decoration: none')
    expect(home).toContain('border-bottom: var(--bw) solid var(--accent)')
  })
})

describe('tokens', () => {
  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
