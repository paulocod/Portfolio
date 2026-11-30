import { describe, expect, it } from 'vitest'
import { MENU_TOGGLE_EASING, MENU_TOGGLE_MS } from './menuToggle'

describe('tempo do ícone de menu', () => {
  it('o menu vira X em 240 ms, em ease-in-out', () => {
    expect(MENU_TOGGLE_MS).toBe(240)
    expect(MENU_TOGGLE_EASING).toBe('ease-in-out')
  })
})
