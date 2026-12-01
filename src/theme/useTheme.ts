'use client'

import { useSyncExternalStore } from 'react'
import { getSafeStorage } from './safeStorage'
import { prefersLightOf, type Theme } from './theme'
import { createThemeStore } from './themeStore'

let themeStore: ReturnType<typeof createThemeStore> | undefined

const getThemeStore = () =>
  (themeStore ??= createThemeStore(getSafeStorage(window), document, {
    prefersLight: prefersLightOf(window),
  }))

const noop = () => {}

export const useTheme = (): [Theme, () => void] => {
  const store = typeof window === 'undefined' ? undefined : getThemeStore()
  const theme = useSyncExternalStore(
    (listener) => store?.subscribe(listener) ?? noop,
    () => store?.get() ?? 'dark',
    () => 'dark' as Theme,
  )
  return [theme, () => store?.toggle()]
}
