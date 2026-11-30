import { describe, expect, it } from 'vitest'
import { headPhase, isEntering, revealPhase } from './phase'

describe('revealPhase', () => {
  it('antes de medir, o título está pendente: visível sem JavaScript, escondido com ele', () => {
    expect(revealPhase({ reducedMotion: false, measured: false, revealed: false })).toBe('pending')
  })

  it('medido e ainda fora da tela, as linhas esperam abaixo da máscara', () => {
    expect(revealPhase({ reducedMotion: false, measured: true, revealed: false })).toBe('armed')
  })

  it('medido e já na tela, as linhas sobem', () => {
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

describe('isEntering', () => {
  it('é verdadeiro quando algum registro está interceptando a tela', () => {
    expect(isEntering([{ isIntersecting: false }, { isIntersecting: true }])).toBe(true)
  })

  it('é falso quando nenhum registro intercepta, ou sem registros', () => {
    expect(isEntering([{ isIntersecting: false }])).toBe(false)
    expect(isEntering([])).toBe(false)
  })
})

describe('headPhase', () => {
  it('antes de a seção entrar, o cabeçalho está pendente', () => {
    expect(headPhase({ reducedMotion: false, seen: false })).toBe('pending')
  })

  it('quando a seção entra, o cabeçalho cresce', () => {
    expect(headPhase({ reducedMotion: false, seen: true })).toBe('shown')
  })

  it('com reduzir movimento aparece pronto, sem esperar a seção entrar', () => {
    expect(headPhase({ reducedMotion: true, seen: false })).toBe('shown')
    expect(headPhase({ reducedMotion: true, seen: true })).toBe('shown')
  })
})
