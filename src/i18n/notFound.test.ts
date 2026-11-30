import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { requireLocale } from './requireLocale'
import { routing } from './routing'

describe('requireLocale', () => {
  it.each(['en', 'pt'])('devolve %s', (locale) => {
    expect(requireLocale(locale)).toBe(locale)
  })

  it.each(['xx', 'pt-BR', '', 'EN'])('responde 404 para %s', (locale) => {
    let error: { digest?: string } | undefined
    try {
      requireLocale(locale)
    } catch (caught) {
      error = caught as { digest?: string }
    }
    expect(error?.digest).toContain('404')
  })
})

describe('matcher do proxy', () => {
  const source = readFileSync('src/proxy.ts', 'utf8')

  it('trata a raiz e as rotas com prefixo de idioma, e só elas', () => {
    const locales = routing.locales.join('|')
    expect(source).toContain(`matcher: ['/', '/(${locales})/:path*']`)
  })

  it('o matcher é um literal, porque o Next não aceita valor importado', () => {
    expect(source).not.toMatch(/matcher:\s*[A-Za-z_]/)
  })
})

describe('layout', () => {
  it('valida o idioma antes de renderizar', () => {
    const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
    expect(layout).toContain('requireLocale(')
  })
})
