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
  { theme: 'dark', foreground: 'text', background: 'bg', minimum: TEXT, published: 12.8 },
  { theme: 'dark', foreground: 'text', background: 'surface', minimum: TEXT },
  { theme: 'dark', foreground: 'text', background: 'elevated', minimum: TEXT },
  { theme: 'dark', foreground: 'text-2', background: 'bg', minimum: TEXT },
  { theme: 'dark', foreground: 'text-2', background: 'surface', minimum: TEXT },
  { theme: 'dark', foreground: 'text-2', background: 'elevated', minimum: TEXT },
  { theme: 'dark', foreground: 'accent-text', background: 'bg', minimum: TEXT },
  { theme: 'dark', foreground: 'accent-text', background: 'elevated', minimum: TEXT },
  { theme: 'dark', foreground: 'on-accent', background: 'accent', minimum: TEXT },
  { theme: 'dark', foreground: 'secondary-text', background: 'bg', minimum: TEXT },
  { theme: 'dark', foreground: 'secondary-text', background: 'elevated', minimum: TEXT },
  { theme: 'dark', foreground: 'on-secondary', background: 'secondary', minimum: TEXT },
  { theme: 'dark', foreground: 'success', background: 'bg', minimum: TEXT },
  { theme: 'dark', foreground: 'warning', background: 'bg', minimum: TEXT },
  { theme: 'dark', foreground: 'error', background: 'bg', minimum: TEXT },
  { theme: 'dark', foreground: 'border', background: 'bg', minimum: UI },
  { theme: 'dark', foreground: 'border', background: 'surface', minimum: UI },
  { theme: 'dark', foreground: 'border', background: 'elevated', minimum: UI },
  { theme: 'dark', foreground: 'focus', background: 'bg', minimum: UI },
  { theme: 'dark', foreground: 'focus', background: 'surface', minimum: UI },
  { theme: 'dark', foreground: 'focus', background: 'elevated', minimum: UI },
  { theme: 'light', foreground: 'text', background: 'bg', minimum: TEXT },
  { theme: 'light', foreground: 'text', background: 'surface', minimum: TEXT },
  { theme: 'light', foreground: 'text', background: 'elevated', minimum: TEXT },
  { theme: 'light', foreground: 'text-2', background: 'bg', minimum: TEXT },
  { theme: 'light', foreground: 'text-2', background: 'surface', minimum: TEXT },
  { theme: 'light', foreground: 'text-2', background: 'elevated', minimum: TEXT },
  { theme: 'light', foreground: 'accent-text', background: 'bg', minimum: TEXT },
  { theme: 'light', foreground: 'accent-text', background: 'surface', minimum: TEXT },
  { theme: 'light', foreground: 'on-accent', background: 'accent', minimum: TEXT },
  { theme: 'light', foreground: 'secondary-text', background: 'bg', minimum: TEXT },
  { theme: 'light', foreground: 'secondary-text', background: 'surface', minimum: TEXT },
  { theme: 'light', foreground: 'on-secondary', background: 'secondary', minimum: TEXT },
  { theme: 'light', foreground: 'success', background: 'bg', minimum: TEXT },
  { theme: 'light', foreground: 'success', background: 'surface', minimum: TEXT },
  { theme: 'light', foreground: 'warning', background: 'bg', minimum: TEXT },
  { theme: 'light', foreground: 'error', background: 'bg', minimum: TEXT },
  { theme: 'light', foreground: 'border', background: 'bg', minimum: UI },
  { theme: 'light', foreground: 'border', background: 'surface', minimum: UI },
  { theme: 'light', foreground: 'border', background: 'elevated', minimum: UI },
  { theme: 'light', foreground: 'focus', background: 'bg', minimum: UI },
  { theme: 'light', foreground: 'focus', background: 'surface', minimum: UI },
  { theme: 'light', foreground: 'focus', background: 'elevated', minimum: UI },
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

const DESIGN: Record<Theme, TokenMap> = {
  dark: {
    bg: '#14171a',
    surface: '#1c2024',
    elevated: '#252a2f',
    text: '#dcd9d2',
    'text-2': '#a3aaaf',
    border: '#6b7379',
    divider: '#3b4248',
    shadow: '#0c0e10',
    accent: '#ff5a1a',
    'accent-hover': '#ff7a45',
    'accent-text': '#ff5a1a',
    'on-accent': '#14100c',
    secondary: '#4a78ff',
    'secondary-text': '#6f93ff',
    'on-secondary': '#080909',
    success: '#5fcb91',
    warning: '#ffb020',
    error: '#ff5c73',
  },
  light: {
    bg: '#f3f0e9',
    surface: '#e8e4da',
    elevated: '#fbfaf6',
    text: '#1c1f22',
    'text-2': '#4a5157',
    border: '#6f777d',
    divider: '#cdc8bc',
    shadow: '#b9b3a6',
    accent: '#ff4d00',
    'accent-hover': '#ff7a45',
    'accent-text': '#b52f00',
    'on-accent': '#080909',
    secondary: '#2750d6',
    'secondary-text': '#2750d6',
    'on-secondary': '#f3f0e9',
    success: '#1b7346',
    warning: '#7a5000',
    error: '#b21b34',
  },
}

const INFERRED = ['focus']

describe('fidelidade ao mapa de tokens do redesign', () => {
  it.each(['dark', 'light'] as const)(
    'o tema %s tem os hex do design, token por token',
    (theme) => {
      const { focus: _focus, ...defined } = tokens[theme]
      expect(
        Object.fromEntries(Object.entries(defined).map(([k, v]) => [k, v.toLowerCase()])),
      ).toEqual(DESIGN[theme])
    },
  )

  it('só o foco é inferido, porque o mapa de tokens não o define', () => {
    for (const theme of ['dark', 'light'] as const) {
      expect(Object.keys(tokens[theme]).filter((name) => !(name in DESIGN[theme]))).toEqual(
        INFERRED,
      )
    }
  })
})
