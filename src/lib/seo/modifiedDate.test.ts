import { describe, expect, it } from 'vitest'
import { modifiedDate } from './modifiedDate'

const TODAY = new Date('2026-12-10T12:00:00Z')

describe('modifiedDate', () => {
  it('sem updatedAt, vale a data de publicação', () => {
    expect(modifiedDate({ date: '2026-12-01' }, TODAY)).toBe('2026-12-01')
  })

  it('com updatedAt, vale a data da atualização', () => {
    expect(modifiedDate({ date: '2026-12-01', updatedAt: '2026-12-05' }, TODAY)).toBe('2026-12-05')
  })

  it('nunca passa de hoje, nem a atualização nem a publicação', () => {
    expect(modifiedDate({ date: '2026-12-01', updatedAt: '2027-01-01' }, TODAY)).toBe('2026-12-10')
    expect(modifiedDate({ date: '2027-02-01' }, TODAY)).toBe('2026-12-10')
  })

  it('a atualização no mesmo dia da publicação é aceita', () => {
    expect(modifiedDate({ date: '2026-12-01', updatedAt: '2026-12-01' }, TODAY)).toBe('2026-12-01')
  })
})
