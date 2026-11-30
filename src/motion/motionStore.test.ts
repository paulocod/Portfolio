import { describe, expect, it, vi } from 'vitest'
import { brokenStorage, createFakeDocument, createFakeStorage } from '../theme/fakes'
import { MOTION_KEY } from './motion'
import { createMotionStore } from './motionStore'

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

const setup = ({
  system = false,
  stored = {},
}: {
  system?: boolean
  stored?: Record<string, string>
} = {}) => {
  const storage = createFakeStorage(stored)
  const doc = createFakeDocument()
  const fake = createFakeMedia(system)
  const store = createMotionStore(storage, doc, fake.media)
  return { storage, doc, fake, store }
}

describe('estado inicial', () => {
  it('sem preferência nem escolha, o movimento fica completo', () => {
    const { store } = setup()
    expect(store.get()).toEqual({ system: false, paused: false, reduced: false })
  })

  it('o sistema pedindo menos movimento reduz, e a pessoa não parou nada', () => {
    const { store } = setup({ system: true })
    expect(store.get()).toEqual({ system: true, paused: false, reduced: true })
  })

  it('a escolha guardada de parar vale no próximo carregamento', () => {
    const { store } = setup({ stored: { [MOTION_KEY]: 'reduced' } })
    expect(store.get()).toEqual({ system: false, paused: true, reduced: true })
  })

  it('armazenamento quebrado não derruba', () => {
    const store = createMotionStore(
      brokenStorage,
      createFakeDocument(),
      createFakeMedia(false).media,
    )
    expect(store.get().reduced).toBe(false)
  })
})

describe('toggle', () => {
  it('para, grava e marca o documento', () => {
    const { store, storage, doc } = setup()
    store.toggle()
    expect(store.get()).toEqual({ system: false, paused: true, reduced: true })
    expect(storage.getItem(MOTION_KEY)).toBe('reduced')
    expect(doc.documentElement.dataset.motion).toBe('reduced')
  })

  it('volta a animar, grava "full" e marca o documento', () => {
    const { store, storage, doc } = setup({ stored: { [MOTION_KEY]: 'reduced' } })
    store.toggle()
    expect(store.get().reduced).toBe(false)
    expect(storage.getItem(MOTION_KEY)).toBe('full')
    expect(doc.documentElement.dataset.motion).toBe('full')
  })

  it('com o sistema pedindo menos movimento, o botão não desfaz a preferência', () => {
    const { store, storage } = setup({ system: true })
    store.toggle()
    expect(store.get()).toEqual({ system: true, paused: false, reduced: true })
    expect(storage.getItem(MOTION_KEY)).toBeNull()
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
    const doc = createFakeDocument()
    const store = createMotionStore(brokenStorage, doc, createFakeMedia(false).media)
    store.toggle()
    expect(store.get().reduced).toBe(true)
    expect(doc.documentElement.dataset.motion).toBe('reduced')
  })
})

describe('preferência do sistema', () => {
  it('acompanha a mudança enquanto há quem assine, atualiza o documento e avisa', () => {
    const { store, doc, fake } = setup()
    const listener = vi.fn()
    store.subscribe(listener)
    fake.set(true)
    expect(store.get()).toEqual({ system: true, paused: false, reduced: true })
    expect(doc.documentElement.dataset.motion).toBe('reduced')
    expect(listener).toHaveBeenCalledTimes(1)
    fake.set(false)
    expect(store.get().reduced).toBe(false)
    expect(doc.documentElement.dataset.motion).toBe('full')
  })

  it('a escolha de parar sobrevive ao sistema voltar a permitir movimento', () => {
    const { store, fake } = setup({ stored: { [MOTION_KEY]: 'reduced' } })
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
