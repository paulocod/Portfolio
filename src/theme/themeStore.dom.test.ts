import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { THEME_KEY } from './theme'
import { createThemeStore, THEME_FADE_MS } from './themeStore'

const brokenStorage = {
  getItem: () => {
    throw new Error('bloqueado')
  },
  setItem: () => {
    throw new Error('bloqueado')
  },
}

const html = () => document.documentElement

beforeEach(() => {
  localStorage.clear()
  Reflect.deleteProperty(html().dataset, 'theme')
  Reflect.deleteProperty(html().dataset, 'themeFade')
})

afterEach(() => {
  vi.useRealTimers()
})

describe('createThemeStore no DOM', () => {
  it('começa no tema salvo', () => {
    localStorage.setItem(THEME_KEY, 'light')
    expect(createThemeStore(localStorage, document).get()).toBe('light')
  })

  it('começa no escuro sem valor salvo', () => {
    expect(createThemeStore(localStorage, document).get()).toBe('dark')
  })

  it('sem valor salvo, começa no claro quando o sistema prefere o claro', () => {
    const store = createThemeStore(localStorage, document, { prefersLight: () => true })
    expect(store.get()).toBe('light')
  })

  it('a escolha salva vence a preferência do sistema', () => {
    localStorage.setItem(THEME_KEY, 'dark')
    const store = createThemeStore(localStorage, document, { prefersLight: () => true })
    expect(store.get()).toBe('dark')
  })

  it('partindo do claro do sistema, a primeira troca vai para o escuro e fica salva', () => {
    const store = createThemeStore(localStorage, document, { prefersLight: () => true })
    store.toggle()
    expect(store.get()).toBe('dark')
    expect(localStorage.getItem(THEME_KEY)).toBe('dark')
  })

  it('alterna, grava e aplica no documento', () => {
    const store = createThemeStore(localStorage, document)
    store.toggle()
    expect(store.get()).toBe('light')
    expect(localStorage.getItem(THEME_KEY)).toBe('light')
    expect(html().dataset.theme).toBe('light')
    store.toggle()
    expect(localStorage.getItem(THEME_KEY)).toBe('dark')
    expect(html().dataset.theme).toBe('dark')
  })

  it('a preferência gravada vale para o próximo carregamento', () => {
    createThemeStore(localStorage, document).toggle()
    expect(createThemeStore(localStorage, document).get()).toBe('light')
  })

  it('avisa todos os assinantes na troca', () => {
    const store = createThemeStore(localStorage, document)
    const first = vi.fn()
    const second = vi.fn()
    store.subscribe(first)
    store.subscribe(second)
    store.toggle()
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('para de avisar quem cancelou a assinatura', () => {
    const store = createThemeStore(localStorage, document)
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    unsubscribe()
    store.toggle()
    expect(listener).not.toHaveBeenCalled()
  })

  it('continua funcionando quando o armazenamento falha', () => {
    const store = createThemeStore(brokenStorage, document)
    expect(store.get()).toBe('dark')
    store.toggle()
    expect(store.get()).toBe('light')
    expect(html().dataset.theme).toBe('light')
  })
})

describe('fade de cores na troca, no DOM', () => {
  it('dura 200 ms', () => {
    expect(THEME_FADE_MS).toBe(200)
  })

  it('marca o documento durante a troca e desmarca depois de 200 ms', () => {
    vi.useFakeTimers()
    createThemeStore(localStorage, document).toggle()
    expect(html().dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(THEME_FADE_MS - 1)
    expect(html().dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(1)
    expect(html().dataset.themeFade).toBeUndefined()
  })

  it('uma troca no meio do fade reinicia a contagem', () => {
    vi.useFakeTimers()
    const store = createThemeStore(localStorage, document)
    store.toggle()
    vi.advanceTimersByTime(150)
    store.toggle()
    vi.advanceTimersByTime(150)
    expect(html().dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(50)
    expect(html().dataset.themeFade).toBeUndefined()
  })
})
