import { afterEach, describe, expect, it, vi } from 'vitest'
import { brokenStorage, createFakeDocument, createFakeStorage } from './fakes'
import { THEME_KEY } from './theme'
import { createThemeStore, THEME_FADE_MS } from './themeStore'

describe('createThemeStore', () => {
  it('começa no tema salvo', () => {
    const store = createThemeStore(
      createFakeStorage({ [THEME_KEY]: 'light' }),
      createFakeDocument(),
    )
    expect(store.get()).toBe('light')
  })

  it('começa no escuro sem valor salvo', () => {
    expect(createThemeStore(createFakeStorage(), createFakeDocument()).get()).toBe('dark')
  })

  it('sem valor salvo, começa no claro quando o sistema prefere o claro', () => {
    const store = createThemeStore(createFakeStorage(), createFakeDocument(), {
      prefersLight: () => true,
    })
    expect(store.get()).toBe('light')
  })

  it('a escolha salva vence a preferência do sistema', () => {
    const store = createThemeStore(
      createFakeStorage({ [THEME_KEY]: 'dark' }),
      createFakeDocument(),
      { prefersLight: () => true },
    )
    expect(store.get()).toBe('dark')
  })

  it('partindo do claro do sistema, a primeira troca vai para o escuro e fica salva', () => {
    const storage = createFakeStorage()
    const store = createThemeStore(storage, createFakeDocument(), { prefersLight: () => true })
    store.toggle()
    expect(store.get()).toBe('dark')
    expect(storage.getItem(THEME_KEY)).toBe('dark')
  })

  it('alterna, grava e aplica no documento', () => {
    const storage = createFakeStorage()
    const doc = createFakeDocument()
    const store = createThemeStore(storage, doc)
    store.toggle()
    expect(store.get()).toBe('light')
    expect(storage.getItem(THEME_KEY)).toBe('light')
    expect(doc.documentElement.dataset.theme).toBe('light')
    store.toggle()
    expect(storage.getItem(THEME_KEY)).toBe('dark')
    expect(doc.documentElement.dataset.theme).toBe('dark')
  })

  it('a preferência gravada vale para o próximo carregamento', () => {
    const storage = createFakeStorage()
    createThemeStore(storage, createFakeDocument()).toggle()
    expect(createThemeStore(storage, createFakeDocument()).get()).toBe('light')
  })

  it('avisa todos os assinantes na troca', () => {
    const store = createThemeStore(createFakeStorage(), createFakeDocument())
    const first = vi.fn()
    const second = vi.fn()
    store.subscribe(first)
    store.subscribe(second)
    store.toggle()
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('para de avisar quem cancelou a assinatura', () => {
    const store = createThemeStore(createFakeStorage(), createFakeDocument())
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    unsubscribe()
    store.toggle()
    expect(listener).not.toHaveBeenCalled()
  })

  it('continua funcionando quando o armazenamento falha', () => {
    const doc = createFakeDocument()
    const store = createThemeStore(brokenStorage, doc)
    expect(store.get()).toBe('dark')
    store.toggle()
    expect(store.get()).toBe('light')
    expect(doc.documentElement.dataset.theme).toBe('light')
  })
})

describe('fade de cores na troca', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('dura 200 ms', () => {
    expect(THEME_FADE_MS).toBe(200)
  })

  it('marca o documento durante a troca e desmarca depois de 200 ms', () => {
    vi.useFakeTimers()
    const doc = createFakeDocument()
    const store = createThemeStore(createFakeStorage(), doc)
    store.toggle()
    expect(doc.documentElement.dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(THEME_FADE_MS - 1)
    expect(doc.documentElement.dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(1)
    expect(doc.documentElement.dataset.themeFade).toBeUndefined()
  })

  it('uma troca no meio do fade reinicia a contagem', () => {
    vi.useFakeTimers()
    const doc = createFakeDocument()
    const store = createThemeStore(createFakeStorage(), doc)
    store.toggle()
    vi.advanceTimersByTime(150)
    store.toggle()
    vi.advanceTimersByTime(150)
    expect(doc.documentElement.dataset.themeFade).toBe('on')
    vi.advanceTimersByTime(50)
    expect(doc.documentElement.dataset.themeFade).toBeUndefined()
  })
})
