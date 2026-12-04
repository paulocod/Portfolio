import { describe, expect, it } from 'vitest'
import { readTokens } from '../../styles/parseTokens'
import { readBrandColors } from './brand'

describe('cores da marca', () => {
  const { dark } = readTokens()
  const brand = readBrandColors()

  it('o fundo é o --bg do tema escuro', () => {
    expect(brand.background).toBe(dark.bg)
  })

  it('o laranja é o --accent do tema escuro', () => {
    expect(brand.accent).toBe(dark.accent)
  })

  it('as duas cores são hexadecimais resolvidas, sem var()', () => {
    for (const color of Object.values(brand)) expect(color).toMatch(/^#[0-9a-f]{6}$/i)
  })
})
