import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SYSTEM_LIGHT_QUERY, THEME_KEY, themeBootScript } from './theme'
import { createThemeStore } from './themeStore'

const html = () => document.documentElement

const systemPrefersLight = (light: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: light && query === SYSTEM_LIGHT_QUERY,
  }))

const boot = () => {
  new Function(themeBootScript)()
  return html().dataset.theme
}

beforeEach(() => {
  localStorage.clear()
  Reflect.deleteProperty(html().dataset, 'theme')
  systemPrefersLight(false)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('themeBootScript no DOM, antes da primeira pintura', () => {
  it('aplica o tema claro salvo', () => {
    localStorage.setItem(THEME_KEY, 'light')
    expect(boot()).toBe('light')
  })

  it('aplica o tema escuro salvo', () => {
    localStorage.setItem(THEME_KEY, 'dark')
    expect(boot()).toBe('dark')
  })

  it('aplica o escuro quando não há nada salvo', () => {
    expect(boot()).toBe('dark')
  })

  it('valor salvo inválido cai na preferência do sistema', () => {
    localStorage.setItem(THEME_KEY, 'verde')
    systemPrefersLight(true)
    expect(boot()).toBe('light')
  })

  it('aplica o escuro quando ler o armazenamento lança erro', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    expect(boot()).toBe('dark')
  })

  it('aplica o escuro quando o próprio acesso ao localStorage é bloqueado', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    expect(boot()).toBe('dark')
  })

  it('só mexe no atributo data-theme', () => {
    localStorage.setItem(THEME_KEY, 'light')
    boot()
    expect(Object.keys(html().dataset)).toEqual(['theme'])
  })

  it('na primeira visita, segue o sistema', () => {
    systemPrefersLight(true)
    expect(boot()).toBe('light')
    systemPrefersLight(false)
    expect(boot()).toBe('dark')
  })

  it('a escolha salva vence o sistema', () => {
    localStorage.setItem(THEME_KEY, 'dark')
    systemPrefersLight(true)
    expect(boot()).toBe('dark')
    localStorage.setItem(THEME_KEY, 'light')
    systemPrefersLight(false)
    expect(boot()).toBe('light')
  })

  it('fica no escuro quando matchMedia lança erro', () => {
    vi.stubGlobal('matchMedia', () => {
      throw new Error('sem suporte')
    })
    expect(boot()).toBe('dark')
  })
})

describe('themeBootScript e o store juntos', () => {
  it('o store começa no mesmo tema que o script aplicou', () => {
    localStorage.setItem(THEME_KEY, 'light')
    const applied = boot()
    expect(createThemeStore(localStorage, document).get()).toBe(applied)
  })

  it('depois da troca, o próximo carregamento aplica o tema escolhido', () => {
    createThemeStore(localStorage, document).toggle()
    expect(boot()).toBe('light')
  })
})
