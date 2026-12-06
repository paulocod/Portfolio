import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MOTION_KEY } from './motionState'
import { createMotionStore } from './motionStore'

const brokenStorage = {
  getItem: () => {
    throw new Error('bloqueado')
  },
  setItem: () => {
    throw new Error('bloqueado')
  },
}

const createFakeMedia = (matches: boolean) => {
  const listeners = new Set<() => void>()
  const media = {
    matches,
    addEventListener: (_type: 'change', listener: () => void) => {
      listeners.add(listener)
    },
    removeEventListener: (_type: 'change', listener: () => void) => {
      listeners.delete(listener)
    },
  }
  return {
    media,
    set: (next: boolean) => {
      media.matches = next
      for (const listener of [...listeners]) listener()
    },
    count: () => listeners.size,
  }
}

const otherTab = (key: string | null, value?: string) => {
  if (key === MOTION_KEY && value !== undefined) localStorage.setItem(key, value)
  window.dispatchEvent(new StorageEvent('storage', { key }))
}

const motion = () => document.documentElement.dataset.motion

const setup = ({ system = false }: { system?: boolean } = {}) => {
  const fake = createFakeMedia(system)
  const store = createMotionStore(localStorage, document, fake.media, window)
  return { fake, store }
}

beforeEach(() => {
  localStorage.clear()
  Reflect.deleteProperty(document.documentElement.dataset, 'motion')
})

describe('estado inicial', () => {
  it('sem preferência nem escolha, o movimento fica completo', () => {
    expect(setup().store.get()).toEqual({ system: false, paused: false, reduced: false })
  })

  it('o sistema pedindo menos movimento reduz, e a pessoa não parou nada', () => {
    expect(setup({ system: true }).store.get()).toEqual({
      system: true,
      paused: false,
      reduced: true,
    })
  })

  it('a escolha guardada de parar vale no próximo carregamento', () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    expect(setup().store.get()).toEqual({ system: false, paused: true, reduced: true })
  })

  it('armazenamento quebrado não derruba', () => {
    const store = createMotionStore(brokenStorage, document, createFakeMedia(false).media, window)
    expect(store.get().reduced).toBe(false)
  })
})

describe('toggle', () => {
  it('para, grava e marca o documento', () => {
    const { store } = setup()
    store.toggle()
    expect(store.get()).toEqual({ system: false, paused: true, reduced: true })
    expect(localStorage.getItem(MOTION_KEY)).toBe('reduced')
    expect(motion()).toBe('reduced')
  })

  it('volta a animar, grava "full" e marca o documento', () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    const { store } = setup()
    store.toggle()
    expect(store.get().reduced).toBe(false)
    expect(localStorage.getItem(MOTION_KEY)).toBe('full')
    expect(motion()).toBe('full')
  })

  it('com o sistema pedindo menos movimento, o botão não desfaz a preferência', () => {
    const { store } = setup({ system: true })
    store.toggle()
    expect(store.get()).toEqual({ system: true, paused: false, reduced: true })
    expect(localStorage.getItem(MOTION_KEY)).toBeNull()
    expect(motion()).toBeUndefined()
  })

  it('avisa todos os assinantes, e quem saiu não é avisado', () => {
    const { store } = setup()
    const first = vi.fn()
    const second = vi.fn()
    store.subscribe(first)
    const off = store.subscribe(second)
    store.toggle()
    off()
    store.toggle()
    expect(first).toHaveBeenCalledTimes(2)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('o estado muda de objeto só quando muda de valor', () => {
    const { store } = setup()
    const before = store.get()
    expect(store.get()).toBe(before)
    store.toggle()
    expect(store.get()).not.toBe(before)
  })

  it('armazenamento quebrado não impede de parar', () => {
    const store = createMotionStore(brokenStorage, document, createFakeMedia(false).media, window)
    store.toggle()
    expect(store.get().reduced).toBe(true)
    expect(motion()).toBe('reduced')
  })
})

describe('outras abas', () => {
  it('parar em uma aba para as outras, e animar de novo também', () => {
    const { store } = setup()
    const listener = vi.fn()
    const off = store.subscribe(listener)
    otherTab(MOTION_KEY, 'reduced')
    expect(store.get()).toEqual({ system: false, paused: true, reduced: true })
    expect(motion()).toBe('reduced')
    expect(listener).toHaveBeenCalledTimes(1)
    otherTab(MOTION_KEY, 'full')
    expect(store.get().reduced).toBe(false)
    expect(motion()).toBe('full')
    off()
  })

  it('ignora outras chaves e mudanças que não alteram o estado', () => {
    const { store } = setup()
    const listener = vi.fn()
    const off = store.subscribe(listener)
    localStorage.setItem(MOTION_KEY, 'reduced')
    otherTab('outra')
    expect(listener).not.toHaveBeenCalled()
    expect(store.get().paused).toBe(false)
    otherTab(MOTION_KEY, 'full')
    expect(listener).not.toHaveBeenCalled()
    off()
  })

  it('limpar o armazenamento (chave nula) volta ao que está guardado', () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    const { store } = setup()
    const off = store.subscribe(() => {})
    localStorage.setItem(MOTION_KEY, 'full')
    otherTab(null)
    expect(store.get().paused).toBe(false)
    off()
  })

  it('só ouve as outras abas enquanto há assinantes', () => {
    const { store } = setup()
    otherTab(MOTION_KEY, 'reduced')
    expect(store.get().paused).toBe(false)
    const off = store.subscribe(() => {})
    off()
    otherTab(MOTION_KEY, 'reduced')
    expect(store.get().paused).toBe(false)
  })
})

describe('preferência do sistema', () => {
  it('acompanha a mudança enquanto há quem assine, atualiza o documento e avisa', () => {
    const { store, fake } = setup()
    const listener = vi.fn()
    store.subscribe(listener)
    fake.set(true)
    expect(store.get()).toEqual({ system: true, paused: false, reduced: true })
    expect(motion()).toBe('reduced')
    expect(listener).toHaveBeenCalledTimes(1)
    fake.set(false)
    expect(store.get().reduced).toBe(false)
    expect(motion()).toBe('full')
  })

  it('a escolha de parar sobrevive ao sistema voltar a permitir movimento', () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    const { store, fake } = setup()
    store.subscribe(() => {})
    fake.set(true)
    fake.set(false)
    expect(store.get()).toEqual({ system: false, paused: true, reduced: true })
  })

  it('só ouve o sistema enquanto há assinantes', () => {
    const { store, fake } = setup()
    expect(fake.count()).toBe(0)
    const off = store.subscribe(() => {})
    expect(fake.count()).toBe(1)
    off()
    expect(fake.count()).toBe(0)
  })
})
