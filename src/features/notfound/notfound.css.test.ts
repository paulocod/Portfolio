import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readTokens } from '../../styles/parseTokens'

const css = readFileSync('src/features/notfound/notfound.css', 'utf8')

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

  it('abaixo de 1024 px a órbita tem 160 px, inteira na tela, com o wireframe centrado no círculo', () => {
    const orbit = bodyOf('.notfound__orbit')
    expect(orbit).toContain('width: 160px')
    expect(orbit).toContain('right: var(--space-3)')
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
  })

  it('o apoio tem 19 px, entrelinha 1,7 e até 520 px no desktop', () => {
    const lead = bodyOf('.notfound__lead')
    expect(lead).toContain('font-size: 1.1875rem')
    expect(lead).toContain('line-height: 1.7')
    expect(lead).toContain('color: var(--text-2)')
  })

  it('a repetição da etiqueta em outro idioma só aparece no desktop', () => {
    expect(bodyOf('.notfound__eyebrow-alt')).toContain('display: none')
    expect(bodyOf('.notfound__eyebrow-alt', DESKTOP)).toContain('display: inline')
  })
})

const { base } = readTokens()
const REM = 16

const declaration = (body: string, property: string): string =>
  new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`).exec(body)?.[1]?.trim() ?? ''

const px = (value: string): number => {
  const token = /^var\(--([\w-]+)\)$/.exec(value)
  if (token) return px(base[token[1]] ?? '')
  if (value.endsWith('rem')) return Number.parseFloat(value) * REM
  if (value.endsWith('px')) return Number.parseFloat(value)
  return Number.NaN
}

const mobileGeometry = (width: number) => {
  const inner = bodyOf('.notfound__inner')
  const eyebrow = bodyOf('.notfound__eyebrow')
  const numeral = bodyOf('.notfound__numeral')
  const orbit = bodyOf('.notfound__orbit')
  const gap = px(declaration(inner, 'gap'))
  const eyebrowTop = px(declaration(inner, 'padding-block'))
  const eyebrowBottom =
    eyebrowTop + px(declaration(eyebrow, 'font-size')) * Number(declaration(eyebrow, 'line-height'))
  const numeralTop = eyebrowBottom + gap
  const numeralBottom =
    numeralTop + px(declaration(numeral, 'font-size')) * Number(declaration(numeral, 'line-height'))
  const titleTop = numeralBottom + gap
  const size = px(declaration(orbit, 'width'))
  const top = px(declaration(orbit, 'top'))
  const left = width - px(declaration(orbit, 'right')) - size
  return { eyebrowBottom, numeralTop, numeralBottom, titleTop, top, bottom: top + size, left, size }
}

describe('o texto de leitura nunca fica sobre o laranja abaixo de 1024 px', () => {
  it.each([360, 390, 600, 768, 1023])(
    'em %i px o círculo fica entre a etiqueta e o título, só atrás do 404 decorativo',
    (width) => {
      const geometry = mobileGeometry(width)
      expect(Number.isFinite(geometry.titleTop)).toBe(true)
      expect(geometry.top).toBeGreaterThanOrEqual(geometry.eyebrowBottom + 4)
      expect(geometry.bottom).toBeLessThanOrEqual(geometry.titleTop - 4)
      expect(geometry.left).toBeGreaterThanOrEqual(0)
      expect(geometry.left + geometry.size).toBeLessThanOrEqual(width)
    },
  )

  it('a órbita fica por cima do 404 para o wireframe aparecer, e volta para trás do texto no desktop', () => {
    expect(bodyOf('.notfound__inner')).toContain('z-index: 1')
    expect(bodyOf('.notfound__orbit')).toContain('z-index: 2')
    expect(bodyOf('.notfound__orbit', DESKTOP)).toContain('z-index: 0')
  })

  it('a órbita fica centrada na faixa do 404', () => {
    const geometry = mobileGeometry(390)
    const middle = (geometry.numeralTop + geometry.numeralBottom) / 2
    expect(Math.abs((geometry.top + geometry.bottom) / 2 - middle)).toBeLessThanOrEqual(1)
  })

  it('a partir de 1024 px o título e o apoio param antes da órbita, sem passar de 640 e 520 px', () => {
    const room = 'calc(100% - clamp(260px, 29.17vw, 420px) - var(--space-8))'
    expect(bodyOf('.notfound__title', DESKTOP)).toContain(`max-width: min(640px, ${room})`)
    expect(bodyOf('.notfound__lead', DESKTOP)).toContain(`max-width: min(520px, ${room})`)
  })
})

describe('ações', () => {
  it('ficam lado a lado e quebram linha quando não cabem', () => {
    const actions = bodyOf('.notfound__actions')
    expect(actions).toContain('display: flex')
    expect(actions).toContain('flex-wrap: wrap')
    expect(actions).toContain('align-items: center')
  })

  it('o link da Home repete o .home-head__link: alvo de 44 px, mono, maiúsculo e sublinhado laranja no texto', () => {
    const home = bodyOf('.notfound__home')
    expect(home).toContain('display: inline-flex')
    expect(home).toContain('align-items: center')
    expect(home).toContain('min-height: 44px')
    expect(home).toContain('font-family: var(--font-mono)')
    expect(home).toContain('font-weight: 700')
    expect(home).toContain('font-size: 0.8125rem')
    expect(home).toContain('text-transform: uppercase')
    expect(home).toContain('letter-spacing: var(--ls-button)')
    expect(home).toContain('color: var(--text)')
    expect(home).toContain('text-decoration: none')
    expect(home).not.toContain('border-bottom')
    const text = bodyOf('.notfound__home-text')
    expect(text).toContain('padding-bottom: var(--space-1)')
    expect(text).toContain('border-bottom: var(--bw) solid var(--accent)')
  })

  it('no hover o sublinhado troca de cor, só em quem tem hover', () => {
    expect(bodyOf('.notfound__home:hover .notfound__home-text', '@media (hover: hover)')).toContain(
      'border-bottom-color: var(--text)',
    )
  })

  it('nenhum espaço solto fora da escala', () => {
    expect(css).not.toMatch(/(?:padding|margin|gap)[\w-]*:\s*[^;]*\b2px/)
  })
})

describe('tokens', () => {
  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
