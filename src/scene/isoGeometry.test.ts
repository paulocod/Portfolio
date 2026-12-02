import { describe, expect, it } from 'vitest'
import {
  BLOCKS,
  boxToWorld,
  gridLines,
  PLATFORM,
  projectToSvg,
  SCREEN,
  SCREEN_LINES,
  toWorld,
} from './isoGeometry'

const close = (actual: [number, number], expected: [number, number]) => {
  expect(actual[0]).toBeCloseTo(expected[0], 0)
  expect(actual[1]).toBeCloseTo(expected[1], 0)
}

describe('projectToSvg', () => {
  it('leva os cantos da plataforma aos pontos do SVG de referência', () => {
    close(projectToSvg(0, 0, 0), [320, 454])
    close(projectToSvg(PLATFORM.a[1], 0, 0), [631.8, 274])
    close(projectToSvg(PLATFORM.a[1], PLATFORM.b[1], 0), [372, 124])
    close(projectToSvg(0, PLATFORM.b[1], 0), [60.2, 304])
    close(projectToSvg(0, 0, PLATFORM.h[0]), [320, 470])
  })

  it('leva o canto frontal de baixo de cada bloco ao SVG', () => {
    const expected: Record<string, [number, number]> = {
      tower: [389.3, 244],
      cassette: [484.5, 299],
      base: [302.7, 394],
      monitor: [298.4, 340.5],
      keyboard: [363.3, 419],
    }
    for (const block of BLOCKS) {
      close(projectToSvg(block.a[0], block.b[0], block.h[0]), expected[block.id])
    }
  })

  it('leva o topo de cada bloco ao SVG', () => {
    const top: Record<string, [number, number]> = {
      tower: [389.3, 74],
      cassette: [484.5, 171],
      base: [328.7, 203],
      monitor: [315.7, 90.5],
      keyboard: [445.6, 316.5],
    }
    for (const block of BLOCKS) {
      close(projectToSvg(block.a[1], block.b[1], block.h[1]), top[block.id])
    }
  })

  it('põe a tela e as linhas na face frontal do monitor', () => {
    close(projectToSvg(SCREEN.a[0], SCREEN.b, SCREEN.h[0]), [309.6, 313.2])
    close(projectToSvg(SCREEN.a[1], SCREEN.b, SCREEN.h[1]), [399.7, 167.6])
    const [first, second, third] = SCREEN_LINES
    close(projectToSvg(first.a[1], SCREEN.b, first.h[0]), [381.7, 253.4])
    close(projectToSvg(second.a[1], SCREEN.b, second.h[0]), [365.9, 243])
    close(projectToSvg(third.a[1], SCREEN.b, third.h[0]), [381.7, 214.4])
  })
})

describe('toWorld', () => {
  it('centra a plataforma na origem com o eixo y para cima', () => {
    expect(toWorld(180, 150, 0)).toEqual([0, 0, 0])
    const [, y] = toWorld(0, 0, 100)
    expect(y).toBeCloseTo(1)
  })
})

describe('boxToWorld', () => {
  it('devolve centro e tamanho positivos', () => {
    const tower = BLOCKS.find((block) => block.id === 'tower')
    expect(tower).toBeDefined()
    if (!tower) return
    const { position, size } = boxToWorld(tower)
    expect(size).toEqual([0.6, 1.1, 0.6])
    expect(position[1]).toBeCloseTo(0.55)
    const corner = toWorld(tower.a[0], tower.b[0], tower.h[0])
    expect(position[0] + size[0] / 2).toBeCloseTo(corner[0])
    expect(position[2] + size[2] / 2).toBeCloseTo(corner[2])
  })
})

describe('gridLines', () => {
  it('gera as nove linhas tracejadas do topo da plataforma', () => {
    const lines = gridLines()
    expect(lines).toHaveLength(9)
    close(projectToSvg(...lines[0][0]), [372, 424])
    close(projectToSvg(...lines[0][1]), [112.2, 274])
    close(projectToSvg(...lines[5][0]), [268, 424])
    close(projectToSvg(...lines[5][1]), [579.8, 244])
  })
})
