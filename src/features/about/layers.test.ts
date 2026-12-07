import { describe, expect, it } from 'vitest'
import {
  approach,
  isSettled,
  layerShiftY,
  normalizePointer,
  planeTransform,
  scrollProgress,
} from './layers'

describe('normalizePointer', () => {
  it('vai de -1 na borda de cima ou da esquerda a 1 na de baixo ou da direita, com 0 no centro', () => {
    expect(normalizePointer(0, 1000)).toBe(-1)
    expect(normalizePointer(500, 1000)).toBe(0)
    expect(normalizePointer(1000, 1000)).toBe(1)
    expect(normalizePointer(250, 1000)).toBe(-0.5)
  })

  it('não passa de -1 nem de 1', () => {
    expect(normalizePointer(-50, 1000)).toBe(-1)
    expect(normalizePointer(1500, 1000)).toBe(1)
  })

  it('sem tamanho fica no centro', () => {
    expect(normalizePointer(10, 0)).toBe(0)
  })
})

describe('scrollProgress', () => {
  it('é 0 no topo, cresce linearmente e fica em 1 depois da altura do cabeçalho', () => {
    expect(scrollProgress(0, 520)).toBe(0)
    expect(scrollProgress(260, 520)).toBe(0.5)
    expect(scrollProgress(520, 520)).toBe(1)
    expect(scrollProgress(5000, 520)).toBe(1)
    expect(scrollProgress(-30, 520)).toBe(0)
  })

  it('sem altura não desloca', () => {
    expect(scrollProgress(100, 0)).toBe(0)
  })
})

describe('layerShiftY', () => {
  it('soma o ponteiro e o scroll', () => {
    expect(layerShiftY(0.25, 0.5)).toBe(0.75)
    expect(layerShiftY(-0.5, 0.25)).toBe(-0.25)
  })

  it('nunca passa de 1 nem de -1, para os planos não irem além do alcance', () => {
    expect(layerShiftY(1, 1)).toBe(1)
    expect(layerShiftY(0.8, 0.9)).toBe(1)
    expect(layerShiftY(-1, 0)).toBe(-1)
  })
})

describe('approach', () => {
  it('sem tempo, não sai do lugar', () => {
    expect(approach(0.2, 1, 0)).toBe(0.2)
  })

  it('anda em direção ao alvo sem passar dele', () => {
    const next = approach(0, 1, 16)
    expect(next).toBeGreaterThan(0)
    expect(next).toBeLessThan(1)
    expect(approach(1, 0, 16)).toBeGreaterThan(0)
    expect(approach(0, 1, 100000)).toBeCloseTo(1, 6)
  })

  it('dois passos curtos valem um passo do dobro do tempo, em qualquer taxa de quadros', () => {
    const twice = approach(approach(0, 1, 8), 1, 8)
    expect(twice).toBeCloseTo(approach(0, 1, 16), 10)
  })

  it('quanto mais longe do alvo, maior o passo', () => {
    expect(approach(0, 1, 16)).toBeGreaterThan(approach(0.5, 1, 16) - 0.5)
  })
})

describe('isSettled', () => {
  it('é verdade só quando o plano está praticamente no alvo', () => {
    expect(isSettled(0.5, 0.5)).toBe(true)
    expect(isSettled(0.5, 0.5004)).toBe(true)
    expect(isSettled(0.5, 0.51)).toBe(false)
  })
})

describe('planeTransform', () => {
  it('desloca em pixels pelo alcance de 100 e pelo fator do plano', () => {
    expect(planeTransform(1, -0.5, 0.4)).toBe('translate3d(40px, -20px, 0px)')
    expect(planeTransform(0, 0, 0.1)).toBe('translate3d(0px, 0px, 0px)')
  })

  it('arredonda para não gravar frações de pixel sem efeito', () => {
    expect(planeTransform(0.123456, 0, 0.4)).toBe('translate3d(4.94px, 0px, 0px)')
  })

  it('nunca escreve -0', () => {
    expect(planeTransform(-0, -0, 0.4)).toBe('translate3d(0px, 0px, 0px)')
  })
})
