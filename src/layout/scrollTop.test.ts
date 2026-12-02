import { describe, expect, it } from 'vitest'
import { SHOW_AFTER_PX, scrollBehavior, shouldShow } from './scrollTop'

describe('shouldShow', () => {
  it('fica escondido no topo e perto dele', () => {
    expect(shouldShow(0)).toBe(false)
    expect(shouldShow(SHOW_AFTER_PX)).toBe(false)
  })

  it('aparece depois de rolar além do limite', () => {
    expect(shouldShow(SHOW_AFTER_PX + 1)).toBe(true)
    expect(shouldShow(5000)).toBe(true)
  })
})

describe('scrollBehavior', () => {
  it('rola suave por padrão', () => {
    expect(scrollBehavior(false)).toBe('smooth')
  })

  it('vai direto ao topo para quem pediu reduzir movimento', () => {
    expect(scrollBehavior(true)).toBe('auto')
  })
})
