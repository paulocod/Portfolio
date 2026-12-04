import { describe, expect, it, vi } from 'vitest'
import { brokenStorage, createFakeDocument, createFakeStorage } from '@/lib/theme/fakes'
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

const createFakeEvents = () => {
  const listeners = new Set<(event: { key: string | null }) => void>()
  return {
    events: {
      addEventListener: (_type: 'storage', listener: (event: { key: string | null }) => void) => {
        listeners.add(listener)
      },
      removeEventListener: (
        _type: 'storage',
        listener: (event: { key: string | null }) => void,
      ) => {
        listeners.delete(listener)
      },
    },
    emit: (key: string | null) => {
      for (const listener of [...listeners]) listener({ key })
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
  const tabs = createFakeEvents()
  const store = createMotionStore(storage, doc, fake.media, tabs.events)
  return { storage, doc, fake, store, tabs }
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
      createFakeEvents().events,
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
    const store = createMotionStore(
      brokenStorage,
      doc,
      createFakeMedia(false).media,
      createFakeEvents().events,
    )
    store.toggle()
    expect(store.get().reduced).toBe(true)
    expect(doc.documentElement.dataset.motion).toBe('reduced')
  })
})

describe('outras abas', () => {
  it('parar em uma aba para as outras, e animar de novo também', () => {
    const { store, storage, doc, tabs } = setup()
    const listener = vi.fn()
    store.subscribe(listener)
    storage.setItem(MOTION_KEY, 'reduced')
    tabs.emit(MOTION_KEY)
    expect(store.get()).toEqual({ system: false, paused: true, reduced: true })
    expect(doc.documentElement.dataset.motion).toBe('reduced')
    expect(listener).toHaveBeenCalledTimes(1)
    storage.setItem(MOTION_KEY, 'full')
    tabs.emit(MOTION_KEY)
    expect(store.get().reduced).toBe(false)
  })

  it('ignora outras chaves e mudanças que não alteram o estado', () => {
    const { store, storage, tabs } = setup()
    const listener = vi.fn()
    store.subscribe(listener)
    storage.setItem(MOTION_KEY, 'reduced')
    tabs.emit('outra')
    expect(listener).not.toHaveBeenCalled()
    expect(store.get().paused).toBe(false)
    storage.setItem(MOTION_KEY, 'full')
    tabs.emit(MOTION_KEY)
    expect(listener).not.toHaveBeenCalled()
  })

  it('limpar o armazenamento (chave nula) volta ao que está guardado', () => {
    const { store, tabs, storage } = setup({ stored: { [MOTION_KEY]: 'reduced' } })
    store.subscribe(() => {})
    storage.setItem(MOTION_KEY, 'full')
    tabs.emit(null)
    expect(store.get().paused).toBe(false)
  })

  it('só ouve o armazenamento enquanto há assinantes', () => {
    const { store, tabs } = setup()
    expect(tabs.count()).toBe(0)
    const off = store.subscribe(() => {})
    expect(tabs.count()).toBe(1)
    off()
    expect(tabs.count()).toBe(0)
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
