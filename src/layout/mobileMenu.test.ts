import { describe, expect, it } from 'vitest'
import {
  focusTargetOnTab,
  isEscape,
  MENU_DESKTOP_QUERY,
  MENU_ID,
  shouldCloseOnNavigation,
} from './mobileMenu'

describe('identidade do menu', () => {
  it('o painel tem id estável para o aria-controls do botão', () => {
    expect(MENU_ID).toBe('menu-principal')
  })

  it('o menu some quando a largura chega ao desktop de 1024 px', () => {
    expect(MENU_DESKTOP_QUERY).toBe('(min-width: 1024px)')
  })
})

describe('Tab preso no painel', () => {
  it('no último item, Tab volta ao primeiro', () => {
    expect(focusTargetOnTab({ index: 4, count: 5, shift: false })).toBe(0)
  })

  it('no primeiro item, Shift+Tab vai ao último', () => {
    expect(focusTargetOnTab({ index: 0, count: 5, shift: true })).toBe(4)
  })

  it('no meio, deixa o navegador seguir', () => {
    expect(focusTargetOnTab({ index: 2, count: 5, shift: false })).toBeNull()
    expect(focusTargetOnTab({ index: 2, count: 5, shift: true })).toBeNull()
  })

  it('com o foco fora do painel (índice -1), Tab entra pelo primeiro e Shift+Tab pelo último', () => {
    expect(focusTargetOnTab({ index: -1, count: 5, shift: false })).toBe(0)
    expect(focusTargetOnTab({ index: -1, count: 5, shift: true })).toBe(4)
  })

  it('sem itens focáveis não há para onde ir', () => {
    expect(focusTargetOnTab({ index: -1, count: 0, shift: false })).toBeNull()
  })

  it('com um item só, Tab e Shift+Tab ficam nele', () => {
    expect(focusTargetOnTab({ index: 0, count: 1, shift: false })).toBe(0)
    expect(focusTargetOnTab({ index: 0, count: 1, shift: true })).toBe(0)
  })
})

describe('teclas e navegação', () => {
  it('só Esc fecha', () => {
    expect(isEscape({ key: 'Escape' })).toBe(true)
    expect(isEscape({ key: 'Esc' })).toBe(true)
    expect(isEscape({ key: 'Enter' })).toBe(false)
  })

  it('fecha quando o caminho muda e o menu está aberto', () => {
    expect(shouldCloseOnNavigation({ open: true, previous: '/pt', current: '/pt/sobre' })).toBe(
      true,
    )
    expect(shouldCloseOnNavigation({ open: true, previous: '/pt', current: '/pt' })).toBe(false)
    expect(shouldCloseOnNavigation({ open: false, previous: '/pt', current: '/pt/sobre' })).toBe(
      false,
    )
  })
})
