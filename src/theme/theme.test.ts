import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { brokenStorage, createFakeDocument, createFakeStorage, type FakeStorage } from './fakes'
import {
  nextTheme,
  prefersLightOf,
  resolveTheme,
  SYSTEM_LIGHT_QUERY,
  THEME_KEY,
  themeBootScript,
} from './theme'

const darkSystem = {
  matchMedia: (query: string) => ({ matches: query !== SYSTEM_LIGHT_QUERY }),
}

const runBootScript = (storage: FakeStorage) => {
  const doc = createFakeDocument()
  new Function('localStorage', 'document', 'window', themeBootScript)(storage, doc, darkSystem)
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

describe('resolveTheme com a preferência do sistema', () => {
  it('sem valor salvo, segue o sistema claro', () => {
    expect(resolveTheme(null, true)).toBe('light')
    expect(resolveTheme('azul', true)).toBe('light')
  })

  it('sem valor salvo e sistema escuro, fica no escuro', () => {
    expect(resolveTheme(null, false)).toBe('dark')
  })

  it('a escolha salva vence o sistema', () => {
    expect(resolveTheme('dark', true)).toBe('dark')
    expect(resolveTheme('light', false)).toBe('light')
  })
})

describe('prefersLightOf', () => {
  const windowWith = (matchMedia: (query: string) => { matches: boolean }) =>
    ({ matchMedia }) as unknown as Window

  it('consulta a preferência de esquema claro do sistema', () => {
    const asked: string[] = []
    const read = prefersLightOf(
      windowWith((query) => {
        asked.push(query)
        return { matches: true }
      }),
    )
    expect(read()).toBe(true)
    expect(asked).toEqual([SYSTEM_LIGHT_QUERY])
    expect(SYSTEM_LIGHT_QUERY).toBe('(prefers-color-scheme: light)')
  })

  it('devolve falso quando o sistema não prefere o claro', () => {
    expect(prefersLightOf(windowWith(() => ({ matches: false })))()).toBe(false)
  })

  it('devolve falso quando matchMedia falha ou não existe', () => {
    expect(
      prefersLightOf(
        windowWith(() => {
          throw new Error('sem suporte')
        }),
      )(),
    ).toBe(false)
    expect(prefersLightOf({} as Window)()).toBe(false)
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

describe('themeBootScript com a preferência do sistema', () => {
  const runWithSystem = (storage: FakeStorage, light: boolean) => {
    const doc = createFakeDocument()
    const win = {
      matchMedia: (query: string) => ({ matches: light && query === SYSTEM_LIGHT_QUERY }),
    }
    new Function('localStorage', 'document', 'window', themeBootScript)(storage, doc, win)
    return doc.documentElement.dataset.theme
  }

  it('na primeira visita, aplica o claro quando o sistema prefere o claro', () => {
    expect(runWithSystem(createFakeStorage(), true)).toBe('light')
  })

  it('na primeira visita, aplica o escuro quando o sistema prefere o escuro', () => {
    expect(runWithSystem(createFakeStorage(), false)).toBe('dark')
  })

  it('a escolha salva vence o sistema', () => {
    expect(runWithSystem(createFakeStorage({ [THEME_KEY]: 'dark' }), true)).toBe('dark')
    expect(runWithSystem(createFakeStorage({ [THEME_KEY]: 'light' }), false)).toBe('light')
  })

  it('valor salvo inválido cai na preferência do sistema', () => {
    expect(runWithSystem(createFakeStorage({ [THEME_KEY]: 'verde' }), true)).toBe('light')
  })

  it('fica no escuro quando matchMedia lança erro', () => {
    const doc = createFakeDocument()
    const win = {
      matchMedia: () => {
        throw new Error('sem suporte')
      },
    }
    new Function('localStorage', 'document', 'window', themeBootScript)(
      createFakeStorage(),
      doc,
      win,
    )
    expect(doc.documentElement.dataset.theme).toBe('dark')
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
