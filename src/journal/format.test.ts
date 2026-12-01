import { describe, expect, it } from 'vitest'
import { formatPostDate } from './format'

describe('data do post', () => {
  it('em pt, dia, mês curto em minúsculas e ano', () => {
    expect(formatPostDate('2026-12-10', 'pt')).toBe('10 dez 2026')
    expect(formatPostDate('2026-03-03', 'pt')).toBe('03 mar 2026')
  })

  it('em en, dia, mês curto e ano', () => {
    expect(formatPostDate('2026-12-10', 'en')).toBe('10 Dec 2026')
  })
})
