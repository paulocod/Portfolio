import { describe, expect, it } from 'vitest'
import { getSafeStorage } from './safeStorage'

describe('getSafeStorage', () => {
  it('devolve o localStorage quando está acessível', () => {
    const real = { getItem: () => 'x', setItem: () => undefined }
    expect(getSafeStorage({ localStorage: real } as unknown as Window)).toBe(real)
  })

  it('cai para memória quando o getter do localStorage lança erro', () => {
    const blocked = {
      get localStorage(): Storage {
        throw new Error('SecurityError')
      },
    } as unknown as Window
    const storage = getSafeStorage(blocked)
    expect(storage.getItem('k')).toBeNull()
    storage.setItem('k', 'v')
    expect(storage.getItem('k')).toBe('v')
  })

  it('cai para memória quando o localStorage é nulo', () => {
    const storage = getSafeStorage({ localStorage: null } as unknown as Window)
    storage.setItem('a', '1')
    expect(storage.getItem('a')).toBe('1')
  })
})
