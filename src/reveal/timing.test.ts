import { describe, expect, it } from 'vitest'
import { HEAD_EASING, HEAD_MS, lineDelay, TITLE_EASING, TITLE_MS, TITLE_STAGGER_MS } from './timing'

describe('tempos do reveal', () => {
  it('o número e a linha da seção crescem em 400 ms, com a curva do design', () => {
    expect(HEAD_MS).toBe(400)
    expect(HEAD_EASING).toBe('cubic-bezier(0.2, 0.8, 0.2, 1)')
  })

  it('cada linha do título entra em 500 ms, em ease-out, com 60 ms de intervalo', () => {
    expect(TITLE_MS).toBe(500)
    expect(TITLE_EASING).toBe('ease-out')
    expect(TITLE_STAGGER_MS).toBe(60)
  })
})

describe('lineDelay', () => {
  it('a primeira linha entra sem atraso e as seguintes com 60 ms de intervalo', () => {
    expect(lineDelay(0)).toBe(0)
    expect(lineDelay(1)).toBe(60)
    expect(lineDelay(2)).toBe(120)
    expect(lineDelay(5)).toBe(300)
  })

  it('o título de n linhas termina em (n - 1) x 60 + 500 ms', () => {
    expect(lineDelay(3) + TITLE_MS).toBe(680)
  })
})
