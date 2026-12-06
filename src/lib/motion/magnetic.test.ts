import { describe, expect, it } from 'vitest'
import { MAGNETIC_MAX_PX, MAGNETIC_RADIUS_PX, magneticOffset } from './magnetic'

const rect = { left: 100, top: 100, width: 200, height: 48 }
const center = { x: 200, y: 124 }
const options = { radius: MAGNETIC_RADIUS_PX, max: MAGNETIC_MAX_PX }

describe('magneticOffset', () => {
  it('não move quando o ponteiro está fora do raio', () => {
    expect(magneticOffset({ x: center.x + 400, y: center.y }, rect, options)).toEqual({
      x: 0,
      y: 0,
    })
  })

  it('o raio é medido a partir da borda do botão, e não do centro', () => {
    const rightEdge = rect.left + rect.width
    expect(magneticOffset({ x: rightEdge + 79, y: center.y }, rect, options).x).toBeGreaterThan(0)
    expect(magneticOffset({ x: rightEdge + 81, y: center.y }, rect, options)).toEqual({
      x: 0,
      y: 0,
    })
  })

  it('puxa em direção ao ponteiro dentro do raio', () => {
    const offset = magneticOffset({ x: center.x + 40, y: center.y }, rect, options)
    expect(offset.x).toBeGreaterThan(0)
    expect(offset.y).toBeCloseTo(0)
  })

  it('puxa para cima quando o ponteiro está acima do centro e para a esquerda quando está à esquerda', () => {
    expect(magneticOffset({ x: center.x, y: center.y - 30 }, rect, options).y).toBeLessThan(0)
    expect(magneticOffset({ x: center.x - 40, y: center.y }, rect, options).x).toBeLessThan(0)
  })

  it('nunca passa de 12 px, mesmo com o ponteiro longe do centro', () => {
    const offset = magneticOffset({ x: center.x + 110, y: center.y + 30 }, rect, options)
    expect(Math.hypot(offset.x, offset.y)).toBeLessThanOrEqual(12.0001)
    expect(Math.hypot(offset.x, offset.y)).toBeCloseTo(12, 3)
  })

  it('o puxão cresce com a distância até chegar ao máximo', () => {
    const near = magneticOffset({ x: center.x + 10, y: center.y }, rect, options)
    const far = magneticOffset({ x: center.x + 30, y: center.y }, rect, options)
    expect(far.x).toBeGreaterThan(near.x)
  })

  it('sem distância (ponteiro no centro) não há direção, então não move', () => {
    expect(magneticOffset(center, rect, options)).toEqual({ x: 0, y: 0 })
  })
})
