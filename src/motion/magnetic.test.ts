import { describe, expect, it } from 'vitest'
import {
  MAGNETIC_FOLLOW_EASING,
  MAGNETIC_FOLLOW_MS,
  MAGNETIC_MAX_PX,
  MAGNETIC_RADIUS_PX,
  MAGNETIC_RETURN_EASING,
  MAGNETIC_RETURN_MS,
  type MagnetState,
  magneticOffset,
  magnetStep,
} from './magnetic'

const rect = { left: 100, top: 100, width: 200, height: 48 }
const center = { x: 200, y: 124 }
const options = { radius: MAGNETIC_RADIUS_PX, max: MAGNETIC_MAX_PX }

describe('constantes do design', () => {
  it('o raio é de 80 px e o deslocamento máximo é de 12 px', () => {
    expect(MAGNETIC_RADIUS_PX).toBe(80)
    expect(MAGNETIC_MAX_PX).toBe(12)
  })

  it('o retorno leva 400 ms, com uma sobra elástica no fim', () => {
    expect(MAGNETIC_RETURN_MS).toBe(400)
    expect(MAGNETIC_RETURN_EASING).toBe('cubic-bezier(0.34, 1.56, 0.64, 1)')
  })

  it('seguir o ponteiro leva 300 ms, em desaceleração', () => {
    expect(MAGNETIC_FOLLOW_MS).toBe(300)
    expect(MAGNETIC_FOLLOW_EASING).toBe('cubic-bezier(0.215, 0.61, 0.355, 1)')
  })
})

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

  it('o raio também vale acima e abaixo do botão', () => {
    const bottom = rect.top + rect.height
    expect(magneticOffset({ x: center.x, y: bottom + 79 }, rect, options).y).toBeGreaterThan(0)
    expect(magneticOffset({ x: center.x, y: bottom + 81 }, rect, options)).toEqual({ x: 0, y: 0 })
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

  it('segue o botão onde ele estiver na tela', () => {
    const moved = { ...rect, left: 800, top: 500 }
    const offset = magneticOffset({ x: 800 + 100 + 40, y: 500 + 24 }, moved, options)
    expect(offset.x).toBeGreaterThan(0)
  })
})

describe('magnetStep', () => {
  const idle: MagnetState = { active: false }

  it('fora do raio e parado não faz nada', () => {
    expect(magnetStep(idle, { x: 0, y: 0 })).toEqual({ state: idle, command: null })
  })

  it('ao entrar no raio começa a seguir o ponteiro', () => {
    const result = magnetStep(idle, { x: 5, y: -3 })
    expect(result.state).toEqual({ active: true })
    expect(result.command).toEqual({ phase: 'follow', x: 5, y: -3 })
  })

  it('dentro do raio continua seguindo', () => {
    const result = magnetStep({ active: true }, { x: 7, y: 1 })
    expect(result.state).toEqual({ active: true })
    expect(result.command).toEqual({ phase: 'follow', x: 7, y: 1 })
  })

  it('ao sair do raio solta o botão uma vez, de volta ao zero', () => {
    const released = magnetStep({ active: true }, { x: 0, y: 0 })
    expect(released.state).toEqual({ active: false })
    expect(released.command).toEqual({ phase: 'release', x: 0, y: 0 })
    const again = magnetStep(released.state, { x: 0, y: 0 })
    expect(again.command).toBeNull()
  })
})
