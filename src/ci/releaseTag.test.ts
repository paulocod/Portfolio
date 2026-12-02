import { describe, expect, it } from 'vitest'
import { nextTag } from '../../scripts/release-tag-checks.mjs'

describe('nextTag', () => {
  it('usa a data UTC do commit no formato vAAAA.MM.DD', () => {
    expect(nextTag('2026-12-02T15:00:00Z', [])).toBe('v2026.12.02')
  })

  it('converte para UTC antes de pegar o dia', () => {
    expect(nextTag('2026-12-02T22:30:00-03:00', [])).toBe('v2026.12.03')
    expect(nextTag('2027-01-05T01:00:00+02:00', [])).toBe('v2027.01.04')
  })

  it('no segundo lançamento do dia usa o sufixo .2, depois .3', () => {
    expect(nextTag('2026-12-02T15:00:00Z', ['v2026.12.02'])).toBe('v2026.12.02.2')
    expect(nextTag('2026-12-02T15:00:00Z', ['v2026.12.02', 'v2026.12.02.2'])).toBe('v2026.12.02.3')
  })

  it('segue do maior sufixo, mesmo com buraco ou fora de ordem', () => {
    expect(nextTag('2026-12-02T15:00:00Z', ['v2026.12.02.3', 'v2026.12.02'])).toBe('v2026.12.02.4')
  })

  it('ignora tags de outros dias e fora do padrão', () => {
    expect(
      nextTag('2026-12-02T15:00:00Z', ['v2026.12.01', 'v2026.12.01.2', 'v1.0.0', 'v2026.12.020']),
    ).toBe('v2026.12.02')
  })

  it('recusa data inválida', () => {
    expect(() => nextTag('ontem', [])).toThrow(/data/)
  })
})
