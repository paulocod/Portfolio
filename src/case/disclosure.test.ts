import { describe, expect, it } from 'vitest'
import { opensForHash, toggled } from './disclosure'

describe('toggled', () => {
  it('alterna entre aberto e fechado', () => {
    expect(toggled(true)).toBe(false)
    expect(toggled(false)).toBe(true)
  })
})

describe('opensForHash', () => {
  it('abre quando o hash aponta para a parte', () => {
    expect(opensForHash('#arquitetura', 'arquitetura')).toBe(true)
  })

  it('não abre por outro hash, por hash vazio nem por prefixo', () => {
    expect(opensForHash('#contexto', 'arquitetura')).toBe(false)
    expect(opensForHash('', 'arquitetura')).toBe(false)
    expect(opensForHash('#arquitetura-2', 'arquitetura')).toBe(false)
  })
})
