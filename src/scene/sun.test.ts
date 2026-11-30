import { describe, expect, it } from 'vitest'
import { DEFAULT_SUN, SUN_DROP, SUN_RADIUS, sunScreen } from './sun'

describe('sunScreen', () => {
  it('no valor padrão cai onde o SVG de referência desenha o sol', () => {
    const [x, y] = sunScreen(DEFAULT_SUN, 1)
    expect(Math.abs(x - 210)).toBeLessThan(3)
    expect(Math.abs(y - 170)).toBeLessThan(3)
    expect(SUN_RADIUS).toBe(96)
  })

  it('cruza o arco da esquerda para a direita', () => {
    const [startX] = sunScreen(0, 1)
    const [middleX, middleY] = sunScreen(0.5, 1)
    const [endX, endY] = sunScreen(1, 1)
    expect(startX).toBeLessThan(middleX)
    expect(middleX).toBeLessThan(endX)
    expect(middleY).toBeLessThan(endY)
  })

  it('sem subir fica escondido atrás da plataforma', () => {
    const [, hiddenY] = sunScreen(DEFAULT_SUN, 0)
    const [, risenY] = sunScreen(DEFAULT_SUN, 1)
    expect(hiddenY - SUN_RADIUS).toBeGreaterThan(risenY)
    expect(hiddenY).toBeGreaterThan(260)
  })

  it('limita os parâmetros ao intervalo de 0 a 1', () => {
    expect(sunScreen(-1, 2)).toEqual(sunScreen(0, 1))
    expect(sunScreen(4, -3)).toEqual(sunScreen(1, 0))
  })
})

describe('sol na entrada', () => {
  it('a entrada sobe o sol por 142 px do SVG, de baixo até a posição final', () => {
    expect(SUN_DROP).toBe(142)
    const final = sunScreen(DEFAULT_SUN, 1)
    expect(sunScreen(DEFAULT_SUN, 0)[1] - final[1]).toBeCloseTo(142)
    expect(sunScreen(DEFAULT_SUN, 0.5)[1] - final[1]).toBeCloseTo(71)
  })

  it('a entrada só mexe na altura do sol, nunca na posição horizontal', () => {
    expect(sunScreen(DEFAULT_SUN, 0)[0]).toBeCloseTo(sunScreen(DEFAULT_SUN, 1)[0])
  })

  it('a subida é limitada entre 0 e 1', () => {
    expect(sunScreen(DEFAULT_SUN, -3)[1]).toBeCloseTo(sunScreen(DEFAULT_SUN, 0)[1])
    expect(sunScreen(DEFAULT_SUN, 4)[1]).toBeCloseTo(sunScreen(DEFAULT_SUN, 1)[1])
  })
})
