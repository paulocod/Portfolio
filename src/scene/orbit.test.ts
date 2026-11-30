import { describe, expect, it } from 'vitest'
import {
  isSettled,
  isStageVisible,
  MAX_LIFT_PX,
  MAX_ORBIT_DEG,
  ORBIT_EASE,
  pointerToOrbit,
  stepOrbit,
  withScroll,
} from './orbit'

const rad = (deg: number) => (deg * Math.PI) / 180

describe('pointerToOrbit', () => {
  it('centro do palco não gira', () => {
    expect(pointerToOrbit(0, 0)).toEqual({ yaw: 0, pitch: 0, lift: 0 })
  })

  it('chega a no máximo 8 graus nas bordas', () => {
    expect(MAX_ORBIT_DEG).toBe(8)
    const edge = pointerToOrbit(1, -1)
    expect(edge.yaw).toBeCloseTo(rad(8))
    expect(edge.pitch).toBeCloseTo(rad(-8))
    const beyond = pointerToOrbit(5, 5)
    expect(beyond.yaw).toBeCloseTo(rad(8))
    expect(beyond.pitch).toBeCloseTo(rad(8))
  })
})

describe('stepOrbit', () => {
  it('anda 8% da distância por quadro', () => {
    expect(ORBIT_EASE).toBe(0.08)
    const next = stepOrbit({ yaw: 0, pitch: 0, lift: 0 }, { yaw: 1, pitch: -1, lift: 0 })
    expect(next.yaw).toBeCloseTo(0.08)
    expect(next.pitch).toBeCloseTo(-0.08)
  })

  it('para quando chega perto do alvo', () => {
    const target = { yaw: 0.1, pitch: 0, lift: 0 }
    let current = { yaw: 0, pitch: 0, lift: 0 }
    let frames = 0
    while (!isSettled(current, target) && frames < 1000) {
      current = stepOrbit(current, target)
      frames += 1
    }
    expect(frames).toBeLessThan(200)
    expect(isSettled(current, target)).toBe(true)
  })
})

describe('isSettled por eixo', () => {
  const target = { yaw: 0.1, pitch: 0.1, lift: 0 }

  it('só está assentado quando os dois eixos chegaram', () => {
    expect(isSettled({ yaw: 0.1, pitch: 0.1, lift: 0 }, target)).toBe(true)
    expect(isSettled({ yaw: 0, pitch: 0.1, lift: 0 }, target)).toBe(false)
    expect(isSettled({ yaw: 0.1, pitch: 0, lift: 0 }, target)).toBe(false)
  })
})

describe('elevação da câmera', () => {
  it('a câmera sobe no máximo 12 px', () => {
    expect(MAX_LIFT_PX).toBe(12)
  })

  it('com o ponteiro no meio a câmera fica no nível do repouso', () => {
    expect(pointerToOrbit(0, 0).lift).toBeCloseTo(0)
  })

  it('segue o ponteiro na vertical: no topo sobe 12 px e embaixo desce 12 px', () => {
    expect(pointerToOrbit(0, -1).lift).toBeCloseTo(12)
    expect(pointerToOrbit(0, 1).lift).toBeCloseTo(-12)
    expect(pointerToOrbit(0, -0.5).lift).toBeCloseTo(6)
  })

  it('não depende da posição horizontal', () => {
    expect(pointerToOrbit(-1, -1).lift).toBeCloseTo(pointerToOrbit(1, -1).lift)
  })

  it('nunca passa de 12 px, mesmo com o ponteiro fora do palco', () => {
    expect(pointerToOrbit(0, -5).lift).toBeCloseTo(12)
    expect(pointerToOrbit(0, 9).lift).toBeCloseTo(-12)
  })

  it('a elevação também é amortecida em 0,08 por quadro', () => {
    const next = stepOrbit({ yaw: 0, pitch: 0, lift: 0 }, { yaw: 0, pitch: 0, lift: 10 })
    expect(next.lift).toBeCloseTo(10 * ORBIT_EASE)
  })

  it('só assenta quando a elevação também chegou', () => {
    expect(isSettled({ yaw: 0, pitch: 0, lift: 0 }, { yaw: 0, pitch: 0, lift: 0 })).toBe(true)
    expect(isSettled({ yaw: 0, pitch: 0, lift: 0 }, { yaw: 0, pitch: 0, lift: 5 })).toBe(false)
  })
})

describe('isStageVisible', () => {
  const rect = (top: number, bottom: number) => ({ top, bottom })

  it('é visível quando alguma parte do palco está na janela', () => {
    expect(isStageVisible(rect(100, 500), 900)).toBe(true)
    expect(isStageVisible(rect(-200, 100), 900)).toBe(true)
    expect(isStageVisible(rect(800, 1300), 900)).toBe(true)
  })

  it('não é visível quando o palco está todo acima ou todo abaixo da janela', () => {
    expect(isStageVisible(rect(-500, -1), 900)).toBe(false)
    expect(isStageVisible(rect(901, 1400), 900)).toBe(false)
  })

  it('o limite é inclusivo: encostar na borda ainda conta como visível', () => {
    expect(isStageVisible(rect(-300, 0), 900)).toBe(true)
    expect(isStageVisible(rect(900, 1400), 900)).toBe(true)
  })
})

describe('withScroll', () => {
  const rest = { yaw: 0.1, pitch: -0.05, lift: 0 }

  it('sem scroll não muda nada', () => {
    expect(withScroll(rest, 0)).toEqual(rest)
  })

  it('com o scroll todo a câmera sobe 12 px e o resto fica igual', () => {
    expect(withScroll(rest, 1)).toEqual({ ...rest, lift: MAX_LIFT_PX })
  })

  it('soma à elevação do ponteiro sem passar de 12 px', () => {
    expect(withScroll({ ...rest, lift: 8 }, 1).lift).toBe(MAX_LIFT_PX)
    expect(withScroll({ ...rest, lift: -12 }, 0.5).lift).toBe(-6)
  })

  it('ignora scroll fora de 0 a 1', () => {
    expect(withScroll(rest, 3).lift).toBe(MAX_LIFT_PX)
    expect(withScroll(rest, -2).lift).toBe(0)
  })
})
