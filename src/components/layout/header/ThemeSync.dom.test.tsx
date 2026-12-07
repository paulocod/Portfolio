import { act, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ThemeProvider from '@/lib/theme/ThemeProvider'
import { SYSTEM_LIGHT_QUERY, THEME_KEY } from '@/lib/theme/theme'
import { pt } from '@/messages'
import ThemeToggle from './ThemeToggle'

type Listener = (event: { matches: boolean }) => void

const html = () => document.documentElement

const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)'

const fakeSystem = (initialLight: boolean) => {
  const makeQuery = (media: string, matches: boolean) => {
    const listeners = new Set<Listener>()
    return {
      listeners,
      matches,
      media,
      onchange: null,
      addEventListener: (_: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
      addListener: (listener: Listener) => listeners.add(listener),
      removeListener: (listener: Listener) => listeners.delete(listener),
      dispatchEvent: () => false,
    }
  }
  const light = makeQuery(SYSTEM_LIGHT_QUERY, initialLight)
  const dark = makeQuery(SYSTEM_DARK_QUERY, !initialLight)
  vi.stubGlobal('matchMedia', (media: string) => {
    if (media === SYSTEM_LIGHT_QUERY) return light
    if (media === SYSTEM_DARK_QUERY) return dark
    return makeQuery(media, false)
  })
  const notify = (query: ReturnType<typeof makeQuery>) => {
    for (const listener of [...query.listeners]) listener({ matches: query.matches })
  }
  return {
    listening: () => light.listeners.size + dark.listeners.size,
    prefer: (isLight: boolean) => {
      light.matches = isLight
      dark.matches = !isLight
      notify(light)
      notify(dark)
    },
  }
}

const mount = () => {
  const view = render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    </NextIntlClientProvider>,
  )
  return { ...view, button: screen.getByRole('button', { name: 'Tema escuro' }) }
}

const otherTabSets = (value: string | null) =>
  act(() => {
    if (value === null) localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, value)
    window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY, newValue: value }))
  })

beforeEach(() => {
  localStorage.clear()
  Reflect.deleteProperty(html().dataset, 'theme')
})

afterEach(() => {
  localStorage.clear()
})

describe('tema acompanhando outra aba', () => {
  it('quando outra aba escolhe o claro, esta aba vira clara e o botão acompanha', () => {
    fakeSystem(false)
    const { button } = mount()
    expect(button.getAttribute('aria-pressed')).toBe('true')
    otherTabSets('light')
    expect(html().dataset.theme).toBe('light')
    expect(button.getAttribute('aria-pressed')).toBe('false')
  })

  it('e quando a outra aba volta ao escuro, esta volta também', () => {
    fakeSystem(false)
    localStorage.setItem(THEME_KEY, 'light')
    const { button } = mount()
    otherTabSets('dark')
    expect(html().dataset.theme).toBe('dark')
    expect(button.getAttribute('aria-pressed')).toBe('true')
  })

  it('valor que não é um tema, ou outra chave, não mexe no tema', () => {
    fakeSystem(false)
    const { button } = mount()
    otherTabSets('azul')
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'outra-chave', newValue: 'light' }))
    })
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(html().dataset.theme).not.toBe('light')
  })
})

describe('tema acompanhando o sistema', () => {
  it('sem escolha salva, o sistema virando claro deixa a página clara, e voltando, escura', () => {
    const system = fakeSystem(false)
    const { button } = mount()
    act(() => system.prefer(true))
    expect(html().dataset.theme).toBe('light')
    expect(button.getAttribute('aria-pressed')).toBe('false')
    act(() => system.prefer(false))
    expect(html().dataset.theme).toBe('dark')
    expect(button.getAttribute('aria-pressed')).toBe('true')
  })

  it('com escolha salva, a mudança do sistema não mexe no tema', () => {
    const system = fakeSystem(false)
    localStorage.setItem(THEME_KEY, 'dark')
    const { button } = mount()
    act(() => system.prefer(true))
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(html().dataset.theme).not.toBe('light')
  })

  it('ao desmontar, para de ouvir o sistema', () => {
    const system = fakeSystem(false)
    const { unmount } = mount()
    unmount()
    expect(system.listening()).toBe(0)
  })
})
