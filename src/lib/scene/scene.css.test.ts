import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { readTokens } from '../../styles/parseTokens'
import IsoFallback from './IsoFallback'
import { BLOCKS } from './isoGeometry'

const css = readFileSync('src/lib/scene/scene.css', 'utf8')

const bodyOf = (selector: string): string => {
  const found: string[] = []
  for (const match of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    for (const part of match[1].split(',')) {
      if (part.replace(/\s+/g, ' ').trim() === selector) found.push(match[2])
    }
  }
  return found.join('\n')
}

const html = renderToString(createElement(IsoFallback, { label: 'cena' }))

const usedClasses = [
  ...new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(' '))),
]

describe('classes do SVG', () => {
  it('o SVG usa classes iso-', () => {
    expect(usedClasses.length).toBeGreaterThanOrEqual(10)
  })

  it.each(usedClasses)('a classe .%s tem regra no CSS', (name) => {
    expect(bodyOf(`.${name}`), name).not.toBe('')
  })
})

describe('cores só dos tokens', () => {
  const { base } = readTokens()

  it('toda variável iso- usada no CSS existe nos tokens', () => {
    const runtime = ['iso-appear']
    const used = [...css.matchAll(/var\(--(iso-[\w-]+)/g)]
      .map((match) => match[1])
      .filter((name) => !runtime.includes(name))
    expect(used.length).toBeGreaterThan(10)
    for (const name of used) expect(base[name], name).toBeDefined()
  })

  it('não há hexadecimal, rgb, !important nem fonte solta', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/)
    expect(css).not.toContain('!important')
    expect(css).not.toContain('font-family')
  })

  it.each(['graphite', 'orange', 'offwhite', 'platform'])(
    'as três faces do tom %s usam o token da própria face',
    (tone) => {
      for (const face of ['top', 'left', 'right']) {
        expect(bodyOf(`.iso-fill-${tone}-${face}`)).toContain(`fill: var(--iso-${tone}-${face})`)
      }
    },
  )

  it('todo material usado pelos blocos tem as três faces no CSS', () => {
    for (const tone of new Set(BLOCKS.map((block) => block.tone))) {
      for (const face of ['top', 'left', 'right']) {
        expect(bodyOf(`.iso-fill-${tone}-${face}`), `${tone}-${face}`).not.toBe('')
      }
    }
  })

  it('o contorno é a tinta, a plataforma tem o próprio traço e a grade é tracejada', () => {
    expect(bodyOf('.iso-box')).toContain('stroke: var(--iso-ink)')
    expect(bodyOf('.iso-box')).toContain('stroke-width: 2')
    expect(bodyOf('.iso-box--platform')).toContain('stroke: var(--iso-platform-stroke)')
    expect(bodyOf('.iso-grid')).toContain('stroke-dasharray: 2 6')
  })

  it('o sol, a tela e as linhas do monitor usam os tokens da cena', () => {
    expect(bodyOf('.iso-sun')).toContain('fill: var(--iso-sun)')
    expect(bodyOf('.iso-screen')).toContain('fill: var(--iso-screen)')
    expect(bodyOf('.iso-screen-line')).toContain('fill: var(--iso-screen-line-on)')
  })
})

describe('palco e troca entre o SVG e o canvas', () => {
  it('o palco tem a proporção de 640 por 520 e a largura do contêiner', () => {
    const body = bodyOf('.iso-stage')
    expect(body).toContain('aspect-ratio: 640 / 520')
    expect(body).toContain('width: 100%')
    expect(body).toContain('position: relative')
  })

  it('o canvas aparece com o valor appear e o SVG some com o complemento, então a soma é sempre 1', () => {
    expect(bodyOf('.iso-stage__canvas')).toContain('opacity: var(--iso-appear, 0)')
    expect(bodyOf('.iso-stage__fallback')).toContain('opacity: calc(1 - var(--iso-appear, 0))')
  })

  it('sem o valor appear (sem JavaScript, falha do canvas) o SVG fica totalmente visível', () => {
    expect(bodyOf('.iso-stage__fallback')).toContain('var(--iso-appear, 0)')
    expect(bodyOf('.iso-stage__canvas')).toContain('var(--iso-appear, 0)')
  })

  it('com o plano static o SVG fica opaco, mesmo que sobre um appear velho no estilo em linha', () => {
    expect(bodyOf('.iso-stage[data-plan="static"] .iso-stage__fallback')).toContain('opacity: 1')
  })

  it('o canvas não captura o ponteiro nem tapa o SVG nos cliques', () => {
    expect(bodyOf('.iso-stage__canvas')).toContain('pointer-events: none')
  })

  it('o SVG preenche o palco', () => {
    const body = bodyOf('.iso-svg')
    expect(body).toContain('display: block')
    expect(body).toContain('width: 100%')
    expect(body).toContain('height: 100%')
  })
})
