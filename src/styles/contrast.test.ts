import { describe, expect, it } from 'vitest'
import { contrastRatio, parseHex } from './contrast'

describe('parseHex', () => {
  it('lê hex de 6 dígitos', () => {
    expect(parseHex('#FF4D00')).toEqual([255, 77, 0])
  })

  it('lê hex de 3 dígitos', () => {
    expect(parseHex('#fff')).toEqual([255, 255, 255])
  })

  it('rejeita valor que não é hex', () => {
    expect(() => parseHex('laranja')).toThrow()
  })
})

describe('contrastRatio', () => {
  it('dá 21 entre preto e branco', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
  })

  it('dá 1 entre cores iguais', () => {
    expect(contrastRatio('#4B5156', '#4B5156')).toBeCloseTo(1, 5)
  })

  it('não depende da ordem dos argumentos', () => {
    expect(contrastRatio('#F0EEE9', '#080909')).toBe(contrastRatio('#080909', '#F0EEE9'))
  })

  it('reproduz a razão publicada no design para tinta sobre fundo escuro', () => {
    expect(contrastRatio('#F0EEE9', '#080909')).toBeCloseTo(17.19, 2)
  })

  it('reproduz a razão publicada no design para o laranja como texto', () => {
    expect(contrastRatio('#FF4D00', '#080909')).toBeCloseTo(5.99, 2)
  })
})
