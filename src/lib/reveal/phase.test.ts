import { describe, expect, it } from 'vitest'
import { revealPhase } from './phase'

describe('revealPhase', () => {
  it('antes de medir, está pendente: visível sem JavaScript, escondido com ele', () => {
    expect(revealPhase({ reducedMotion: false, measured: false, revealed: false })).toBe('pending')
  })

  it('medido e ainda fora da tela, fica armado', () => {
    expect(revealPhase({ reducedMotion: false, measured: true, revealed: false })).toBe('armed')
  })

  it('medido e já na tela, é mostrado', () => {
    expect(revealPhase({ reducedMotion: false, measured: true, revealed: true })).toBe('shown')
  })

  it('remedindo depois de aparecer (redimensionou), o texto fica à mostra e não repete a animação', () => {
    expect(revealPhase({ reducedMotion: false, measured: false, revealed: true })).toBe('static')
  })

  it.each([
    [false, false],
    [true, false],
    [true, true],
    [false, true],
  ])('com reduzir movimento é sempre static (medido %s, revelado %s)', (measured, revealed) => {
    expect(revealPhase({ reducedMotion: true, measured, revealed })).toBe('static')
  })
})
