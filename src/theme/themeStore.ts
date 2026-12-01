import { nextTheme, resolveTheme, THEME_KEY, type Theme } from './theme'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

const readStored = (storage: StorageLike): string | null => {
  try {
    return storage.getItem(THEME_KEY)
  } catch {
    return null
  }
}

const writeStored = (storage: StorageLike, theme: Theme) => {
  try {
    storage.setItem(THEME_KEY, theme)
  } catch {
    return
  }
}

export const THEME_FADE_MS = 200

interface ThemeStoreOptions {
  prefersLight?: () => boolean
}

export const createThemeStore = (
  storage: StorageLike,
  doc: Document,
  { prefersLight = () => false }: ThemeStoreOptions = {},
) => {
  let current: Theme = resolveTheme(readStored(storage), prefersLight())
  const listeners = new Set<() => void>()
  let fadeTimer: ReturnType<typeof setTimeout> | undefined

  const startFade = () => {
    clearTimeout(fadeTimer)
    doc.documentElement.dataset.themeFade = 'on'
    fadeTimer = setTimeout(() => {
      Reflect.deleteProperty(doc.documentElement.dataset, 'themeFade')
    }, THEME_FADE_MS)
  }

  return {
    get: (): Theme => current,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    toggle() {
      current = nextTheme(current)
      startFade()
      doc.documentElement.dataset.theme = current
      writeStored(storage, current)
      for (const listener of listeners) listener()
    },
  }
}
