import { describe, expect, it } from 'vitest'
import {
  advanceAngle,
  edgesPath,
  HOVER_DEG_PER_S,
  IDLE_DEG_PER_S,
  STATIC_ANGLE,
  stepSpeed,
} from './wireframe'

const numbers = (path: string) => [...path.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]))

describe('velocidades', () => {
  it('uma volta em 12 s parado e em 3 s com o ponteiro em cima', () => {
    expect(IDLE_DEG_PER_S).toBe(30)
    expect(HOVER_DEG_PER_S).toBe(120)
    expect(360 / IDLE_DEG_PER_S).toBe(12)
    expect(360 / HOVER_DEG_PER_S).toBe(3)
  })
})

describe('edgesPath', () => {
  it('desenha as 12 arestas do cubo, cada uma como um segmento', () => {
    const path = edgesPath(STATIC_ANGLE)
    expect(path.match(/M/g)).toHaveLength(12)
    expect(path.match(/L/g)).toHaveLength(12)
  })

  it('fica dentro da caixa de 96 por 96', () => {
    for (const angle of [0, 15, 45, 90, 137, 270, 359]) {
      for (const value of numbers(edgesPath(angle))) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(96)
      }
    }
  })

  it('muda quando o ângulo muda e repete a cada volta', () => {
    expect(edgesPath(10)).not.toBe(edgesPath(40))
    expect(edgesPath(25)).toBe(edgesPath(385))
  })

  it('é determinístico: o servidor e o cliente geram o mesmo desenho parado', () => {
    expect(edgesPath(STATIC_ANGLE)).toBe(edgesPath(STATIC_ANGLE))
  })
})

describe('advanceAngle', () => {
  it('soma graus por segundo vezes o tempo', () => {
    expect(advanceAngle(10, 30, 1)).toBe(40)
    expect(advanceAngle(10, 120, 0.5)).toBe(70)
  })

  it('dá a volta em 360', () => {
    expect(advanceAngle(350, 30, 1)).toBe(20)
  })

  it('12 s a 30°/s fecham uma volta', () => {
    expect(advanceAngle(STATIC_ANGLE, 30, 12)).toBeCloseTo(STATIC_ANGLE, 6)
  })
})

describe('stepSpeed', () => {
  it('sem tempo não muda', () => {
    expect(stepSpeed(30, 120, 0)).toBe(30)
  })

  it('anda em direção ao alvo sem ultrapassar', () => {
    const up = stepSpeed(30, 120, 0.1)
    expect(up).toBeGreaterThan(30)
    expect(up).toBeLessThan(120)
    const down = stepSpeed(120, 30, 0.1)
    expect(down).toBeLessThan(120)
    expect(down).toBeGreaterThan(30)
  })

  it('assenta no alvo depois de ~2 s', () => {
    let speed = IDLE_DEG_PER_S
    for (let step = 0; step < 120; step += 1) speed = stepSpeed(speed, HOVER_DEG_PER_S, 1 / 60)
    expect(speed).toBeGreaterThan(HOVER_DEG_PER_S - 1)
  })

  it('um quadro longo não pula direto para o alvo', () => {
    expect(stepSpeed(30, 120, 5)).toBeLessThan(120)
  })
})
