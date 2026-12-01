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
      doc.documentElement.dataset.theme = current
      writeStored(storage, current)
      for (const listener of listeners) listener()
    },
  }
}
