import { describe, expect, it } from 'vitest'
import { nextTheme, prefersLightOf, resolveTheme, SYSTEM_LIGHT_QUERY } from './theme'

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
