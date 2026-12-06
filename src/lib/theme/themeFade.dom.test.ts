import { afterEach, describe, expect, it, vi } from 'vitest'
import { startThemeFade, THEME_FADE_MS } from './themeFade'

const html = () => document.documentElement

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(html().dataset, 'themeFade')
})

describe('fade de cores na troca, no DOM', () => {
  it('dura 200 ms', () => {
    expect(THEME_FADE_MS).toBe(200)
  })

  it('marca o documento durante a troca e desmarca depois de 200 ms', () => {
    vi.useFakeTimers()
    startThemeFade(document)
    expect(html().dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(THEME_FADE_MS - 1)
    expect(html().dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(1)
    expect(html().dataset.themeFade).toBeUndefined()
  })

  it('uma troca no meio do fade reinicia a contagem', () => {
    vi.useFakeTimers()
    startThemeFade(document)
    vi.advanceTimersByTime(150)
    startThemeFade(document)
    vi.advanceTimersByTime(150)
    expect(html().dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(50)
    expect(html().dataset.themeFade).toBeUndefined()
  })
})
