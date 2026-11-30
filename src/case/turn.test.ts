import { describe, expect, it } from 'vitest'
import { titleTurn } from './turn'

describe('titleTurn', () => {
  it('começa em 0 no topo', () => {
    expect(titleTurn(0, 560)).toBe(0)
  })

  it('cresce de forma linear até o fim do cabeçalho', () => {
    expect(titleTurn(280, 560)).toBe(0.5)
    expect(titleTurn(560, 560)).toBe(1)
  })

  it('não passa de 1 nem fica abaixo de 0', () => {
    expect(titleTurn(5000, 560)).toBe(1)
    expect(titleTurn(-40, 560)).toBe(0)
  })

  it('sem altura não gira', () => {
    expect(titleTurn(100, 0)).toBe(0)
  })
})
