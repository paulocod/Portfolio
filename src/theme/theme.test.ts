import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { brokenStorage, createFakeDocument, createFakeStorage, type FakeStorage } from './fakes'
import { nextTheme, resolveTheme, THEME_KEY, themeBootScript } from './theme'

const runBootScript = (storage: FakeStorage) => {
  const doc = createFakeDocument()
  new Function('localStorage', 'document', themeBootScript)(storage, doc)
  return doc.documentElement.dataset.theme
}

describe('resolveTheme', () => {
  it('usa o valor salvo quando é válido', () => {
    expect(resolveTheme('light')).toBe('light')
    expect(resolveTheme('dark')).toBe('dark')
  })

  it.each([null, 'azul', '', 'LIGHT'])('cai no escuro para %s', (stored) => {
    expect(resolveTheme(stored)).toBe('dark')
  })
})

describe('nextTheme', () => {
  it('alterna entre escuro e claro', () => {
    expect(nextTheme('dark')).toBe('light')
    expect(nextTheme('light')).toBe('dark')
  })
})

describe('themeBootScript, antes da primeira pintura', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'localStorage')
  })

  it('aplica o tema claro salvo', () => {
    expect(runBootScript(createFakeStorage({ [THEME_KEY]: 'light' }))).toBe('light')
  })

  it('aplica o tema escuro salvo', () => {
    expect(runBootScript(createFakeStorage({ [THEME_KEY]: 'dark' }))).toBe('dark')
  })

  it('aplica o escuro quando não há nada salvo', () => {
    expect(runBootScript(createFakeStorage())).toBe('dark')
  })

  it('aplica o escuro quando o valor salvo é inválido', () => {
    expect(runBootScript(createFakeStorage({ [THEME_KEY]: 'verde' }))).toBe('dark')
  })

  it('aplica o escuro quando ler o armazenamento lança erro', () => {
    expect(runBootScript(brokenStorage)).toBe('dark')
  })

  it('aplica o escuro quando o próprio acesso ao localStorage é bloqueado', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('SecurityError')
      },
    })
    const doc = createFakeDocument()
    new Function('document', themeBootScript)(doc)
    expect(doc.documentElement.dataset.theme).toBe('dark')
  })

  it('só mexe no atributo data-theme', () => {
    const doc = createFakeDocument()
    new Function('localStorage', 'document', themeBootScript)(
      createFakeStorage({ [THEME_KEY]: 'light' }),
      doc,
    )
    expect(Object.keys(doc.documentElement.dataset)).toEqual(['theme'])
  })
})

describe('layout raiz', () => {
  const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')

  it('embute o script do módulo, sem cópia divergente', () => {
    expect(layout).toContain('themeBootScript')
    expect(layout).not.toContain('localStorage.getItem')
  })

  it('declara o tema escuro como padrão e tolera a troca antes da hidratação', () => {
    expect(layout).toMatch(/data-theme="dark"/)
    expect(layout).toContain('suppressHydrationWarning')
  })
})
