'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ReactNode } from 'react'
import { THEME_KEY } from './theme'

const THEMES = ['dark', 'light']

const ThemeProvider = ({ children }: { children: ReactNode }) => (
  <NextThemesProvider
    attribute="data-theme"
    storageKey={THEME_KEY}
    defaultTheme="system"
    enableColorScheme={false}
    themes={THEMES}
  >
    {children}
  </NextThemesProvider>
)

export default ThemeProvider
