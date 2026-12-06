import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

describe('contrastRatio', () => {
  it('preto sobre branco é 21 e a ordem das cores não muda o resultado', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5)
  })

  it('cor igual é 1', () => {
    expect(contrastRatio('#d73a49', '#d73a49')).toBeCloseTo(1, 5)
  })

  it('bate com o valor medido pelo axe para #d73a49 sobre #fbfaf6', () => {
    expect(contrastRatio('#d73a49', '#fbfaf6')).toBeCloseTo(4.37, 1)
  })
})
