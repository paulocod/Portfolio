import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'
import { readTokens, type TokenMap } from './parseTokens'

type Theme = 'dark' | 'light'

interface Pair {
  theme: Theme
  foreground: string
  background: string
  minimum: number
  published?: number
}

const TEXT = 4.5
const UI = 3

const PAIRS: Pair[] = [
  { theme: 'dark', foreground: 'text', background: 'bg', minimum: TEXT, published: 17.19 },
  { theme: 'dark', foreground: 'text', background: 'surface', minimum: TEXT },
  { theme: 'dark', foreground: 'text', background: 'elevated', minimum: TEXT },
  { theme: 'dark', foreground: 'text-2', background: 'bg', minimum: TEXT, published: 7.64 },
  { theme: 'dark', foreground: 'text-2', background: 'surface', minimum: TEXT },
  { theme: 'dark', foreground: 'text-2', background: 'elevated', minimum: TEXT, published: 6.05 },
  { theme: 'dark', foreground: 'accent-text', background: 'bg', minimum: TEXT, published: 5.99 },
  {
    theme: 'dark',
    foreground: 'accent-text',
    background: 'elevated',
    minimum: TEXT,
    published: 4.75,
  },
  { theme: 'dark', foreground: 'on-accent', background: 'accent', minimum: TEXT, published: 5.99 },
  { theme: 'dark', foreground: 'secondary-text', background: 'bg', minimum: TEXT, published: 6.92 },
  { theme: 'dark', foreground: 'secondary-text', background: 'elevated', minimum: TEXT },
  {
    theme: 'dark',
    foreground: 'on-secondary',
    background: 'secondary',
    minimum: TEXT,
    published: 5.15,
  },
  { theme: 'dark', foreground: 'success', background: 'bg', minimum: TEXT, published: 9.0 },
  { theme: 'dark', foreground: 'warning', background: 'bg', minimum: TEXT, published: 10.9 },
  { theme: 'dark', foreground: 'error', background: 'bg', minimum: TEXT, published: 6.67 },
  { theme: 'dark', foreground: 'focus', background: 'bg', minimum: UI },
  { theme: 'light', foreground: 'text', background: 'bg', minimum: TEXT, published: 17.19 },
  { theme: 'light', foreground: 'text', background: 'surface', minimum: TEXT },
  { theme: 'light', foreground: 'text', background: 'elevated', minimum: TEXT },
  { theme: 'light', foreground: 'text-2', background: 'bg', minimum: TEXT, published: 6.94 },
  { theme: 'light', foreground: 'text-2', background: 'surface', minimum: TEXT, published: 6.16 },
  { theme: 'light', foreground: 'accent-text', background: 'bg', minimum: TEXT, published: 5.37 },
  {
    theme: 'light',
    foreground: 'accent-text',
    background: 'surface',
    minimum: TEXT,
    published: 4.77,
  },
  { theme: 'light', foreground: 'on-accent', background: 'accent', minimum: TEXT, published: 5.99 },
  {
    theme: 'light',
    foreground: 'secondary-text',
    background: 'bg',
    minimum: TEXT,
    published: 5.65,
  },
  {
    theme: 'light',
    foreground: 'secondary-text',
    background: 'surface',
    minimum: TEXT,
    published: 5.01,
  },
  {
    theme: 'light',
    foreground: 'on-secondary',
    background: 'secondary',
    minimum: TEXT,
    published: 5.65,
  },
  { theme: 'light', foreground: 'success', background: 'bg', minimum: TEXT, published: 5.89 },
  { theme: 'light', foreground: 'success', background: 'surface', minimum: TEXT, published: 5.23 },
  { theme: 'light', foreground: 'warning', background: 'bg', minimum: TEXT, published: 6.09 },
  { theme: 'light', foreground: 'error', background: 'bg', minimum: TEXT, published: 5.84 },
  { theme: 'light', foreground: 'focus', background: 'bg', minimum: UI },
]

const tokens = readTokens()

const value = (theme: Theme, name: string): string => {
  const map: TokenMap = tokens[theme]
  const found = map[name]
  if (!found) throw new Error(`token --${name} ausente no tema ${theme}`)
  return found
}

describe('tokens de cor', () => {
  it('os dois temas definem exatamente os mesmos nomes', () => {
    expect(Object.keys(tokens.light).sort()).toEqual(Object.keys(tokens.dark).sort())
  })

  it('todo valor de cor é hexadecimal', () => {
    for (const theme of ['dark', 'light'] as const) {
      for (const [name, color] of Object.entries(tokens[theme])) {
        expect(color, `--${name} no tema ${theme}`).toMatch(/^#[0-9a-f]{6}$/i)
      }
    }
  })

  it.each(PAIRS)(
    '$theme: --$foreground sobre --$background',
    ({ theme, foreground, background, minimum, published }) => {
      const ratio = contrastRatio(value(theme, foreground), value(theme, background))
      expect(ratio).toBeGreaterThanOrEqual(minimum)
      if (published !== undefined) expect(ratio).toBeCloseTo(published, 1)
    },
  )
})
