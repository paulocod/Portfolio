import { describe, expect, it } from 'vitest'
import { layerShiftY, normalizePointer, scrollProgress } from './layers'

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
