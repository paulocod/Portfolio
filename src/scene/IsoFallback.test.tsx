import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import IsoFallback from './IsoFallback'
import { BLOCKS, gridLines, SCREEN_LINES } from './isoGeometry'
import { SUN_DROP } from './sun'
import { SVG_HEIGHT, SVG_WIDTH } from './view'

const LABEL = 'Cena isométrica: computador, torre e cassete sobre uma plataforma, com o sol atrás'

const html = renderToString(<IsoFallback label={LABEL} />)

const count = (pattern: RegExp) => html.match(pattern)?.length ?? 0

describe('SVG de fallback no servidor', () => {
  it('é uma imagem com nome acessível e a proporção da cena', () => {
    expect(html).toMatch(/^<svg[^>]*role="img"/)
    expect(html).toContain(`aria-label="${LABEL}"`)
    expect(html).toContain(`viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}"`)
  })

  it('desenha a plataforma, os cinco blocos e o monitor com a tela e as linhas', () => {
    const boxes = 1 + BLOCKS.length
    expect(count(/<g class="iso-box[" ]/g)).toBe(boxes)
    expect(count(/<polygon/g)).toBe(boxes * 3 + 1 + SCREEN_LINES.length)
    expect(count(/class="iso-screen"/g)).toBe(1)
    expect(count(/class="iso-screen-line"/g)).toBe(SCREEN_LINES.length)
  })

  it('desenha o sol e a grade tracejada da plataforma', () => {
    expect(count(/<circle[^>]*class="iso-sun"/g)).toBe(1)
    expect(count(/<line /g)).toBe(gridLines().length)
  })

  it('cada bloco usa as três faces nos tons do seu material', () => {
    for (const tone of new Set(BLOCKS.map((block) => block.tone))) {
      for (const face of ['top', 'left', 'right']) {
        expect(html, `${tone}-${face}`).toContain(`iso-fill-${tone}-${face}`)
      }
    }
    for (const face of ['top', 'left', 'right']) expect(html).toContain(`iso-fill-platform-${face}`)
  })

  it('não carrega cor em linha: tudo vem das classes e dos tokens', () => {
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb|fill="|stroke="/)
  })

  it('não tem texto nem script', () => {
    expect(html).not.toMatch(/<script|<text|<foreignObject/)
  })
})

describe('sol posto', () => {
  const cy = (markup: string) => Number(/<circle[^>]*cy="([\d.]+)"/.exec(markup)?.[1])

  it('sem rise o sol fica no arco; com rise 0 desce a queda inteira do pôr do sol', () => {
    const up = renderToString(<IsoFallback label={LABEL} />)
    const down = renderToString(<IsoFallback label={LABEL} rise={0} />)
    expect(cy(down) - cy(up)).toBeCloseTo(SUN_DROP)
  })
})

describe('módulo', () => {
  const source = readFileSync('src/scene/IsoFallback.tsx', 'utf8')

  it('é um componente de servidor: sem diretiva de cliente e sem hooks', () => {
    expect(source).not.toContain("'use client'")
    expect(source).not.toMatch(/\buse[A-Z]\w+\(/)
  })
})
