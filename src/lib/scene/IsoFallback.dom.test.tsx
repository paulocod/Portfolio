import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import IsoFallback from './IsoFallback'
import { BLOCKS, gridLines, PLATFORM, projectToSvg, SCREEN_LINES } from './isoGeometry'
import { DEFAULT_SUN, SUN_RADIUS, sunScreen } from './sun'
import { SVG_HEIGHT, SVG_WIDTH } from './view'

const LABEL = 'Cena isométrica: computador, torre e cassete sobre uma plataforma, com o sol atrás'

const mount = () => {
  render(<IsoFallback label={LABEL} />)
  return screen.getByRole('img', { name: LABEL })
}

const corner = (a: number, b: number, h: number) =>
  projectToSvg(a, b, h)
    .map((value) => value.toFixed(1))
    .join(',')

describe('SVG de fallback', () => {
  it('é uma imagem SVG com nome acessível e a proporção da cena', () => {
    const svg = mount()
    expect(svg.tagName.toLowerCase()).toBe('svg')
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`)
    expect(svg.classList.contains('iso-svg')).toBe(true)
  })

  it('desenha a plataforma e os blocos, cada um com três faces', () => {
    const svg = mount()
    const boxes = svg.querySelectorAll('g.iso-box')
    expect(boxes).toHaveLength(1 + BLOCKS.length)
    expect(svg.querySelectorAll('g.iso-box--platform')).toHaveLength(1)
    for (const box of boxes) expect(box.querySelectorAll('polygon')).toHaveLength(3)
  })

  it('a plataforma fica embaixo dos blocos e as faces seguem a geometria', () => {
    const svg = mount()
    const [first] = svg.querySelectorAll('g.iso-box')
    expect(first.classList.contains('iso-box--platform')).toBe(true)
    const { a, b, h } = PLATFORM
    const [left, right, top] = first.querySelectorAll('polygon')
    expect(left.getAttribute('points')).toBe(
      [
        corner(a[0], b[0], h[0]),
        corner(a[0], b[1], h[0]),
        corner(a[0], b[1], h[1]),
        corner(a[0], b[0], h[1]),
      ].join(' '),
    )
    expect(right.getAttribute('points')).toBe(
      [
        corner(a[0], b[0], h[0]),
        corner(a[1], b[0], h[0]),
        corner(a[1], b[0], h[1]),
        corner(a[0], b[0], h[1]),
      ].join(' '),
    )
    expect(top.getAttribute('points')).toBe(
      [
        corner(a[0], b[0], h[1]),
        corner(a[1], b[0], h[1]),
        corner(a[1], b[1], h[1]),
        corner(a[0], b[1], h[1]),
      ].join(' '),
    )
  })

  it('o monitor traz a tela e as linhas dela', () => {
    const svg = mount()
    expect(svg.querySelectorAll('polygon.iso-screen')).toHaveLength(1)
    const monitor = BLOCKS.findIndex((block) => block.id === 'monitor')
    const group = svg.querySelectorAll('g.iso-box')[1 + monitor].parentElement
    expect(group?.querySelectorAll('polygon.iso-screen, polygon.iso-screen-line')).toHaveLength(
      1 + SCREEN_LINES.length,
    )
    expect(svg.querySelectorAll('polygon.iso-screen-line')).toHaveLength(SCREEN_LINES.length)
    expect(svg.querySelectorAll('polygon')).toHaveLength(
      (1 + BLOCKS.length) * 3 + 1 + SCREEN_LINES.length,
    )
  })

  it('desenha o sol na posição padrão e a grade da plataforma', () => {
    const svg = mount()
    const [x, y] = sunScreen(DEFAULT_SUN, 1)
    const sun = svg.querySelectorAll('circle.iso-sun')
    expect(sun).toHaveLength(1)
    expect(Number(sun[0].getAttribute('cx'))).toBeCloseTo(x)
    expect(Number(sun[0].getAttribute('cy'))).toBeCloseTo(y)
    expect(Number(sun[0].getAttribute('r'))).toBe(SUN_RADIUS)
    const lines = svg.querySelectorAll('g.iso-grid line')
    expect(lines).toHaveLength(gridLines().length)
    const [from, to] = gridLines()[0]
    expect([lines[0].getAttribute('x1'), lines[0].getAttribute('y1')]).toEqual(
      projectToSvg(...from).map(String),
    )
    expect([lines[0].getAttribute('x2'), lines[0].getAttribute('y2')]).toEqual(
      projectToSvg(...to).map(String),
    )
  })

  it('cada bloco pinta as três faces com as classes do seu tom', () => {
    const svg = mount()
    const boxes = [...svg.querySelectorAll('g.iso-box')]
    const materials = ['platform', ...BLOCKS.map((block) => block.tone)]
    boxes.forEach((box, index) => {
      const classes = [...box.querySelectorAll('polygon')].map((face) => face.getAttribute('class'))
      const tone = materials[index]
      expect(classes).toEqual([
        `iso-fill-${tone}-left`,
        `iso-fill-${tone}-right`,
        `iso-fill-${tone}-top`,
      ])
    })
  })

  it('não carrega cor nem estilo em linha, nem texto ou script', () => {
    const svg = mount()
    expect(svg.querySelector('[fill], [stroke], [style]')).toBeNull()
    expect(svg.querySelector('text, script, foreignObject')).toBeNull()
    expect(svg.textContent).toBe('')
  })
})
