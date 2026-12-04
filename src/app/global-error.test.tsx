import { existsSync, readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import GlobalError from './global-error'

vi.mock('../components/layout/fonts', () => ({ fontVariableClasses: 'fontes-teste' }))

describe('global-error.tsx', () => {
  const source = readFileSync('src/app/global-error.tsx', 'utf8')
  const html = renderToStaticMarkup(
    <GlobalError error={new Error('segredo interno')} retry={vi.fn()} />,
  )

  it('é Client Component e traz o próprio html e body', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(html).toMatch(/^<html[^>]*lang="en"/)
    expect(html).toContain('<body')
  })

  it('mostra os dois idiomas, cada um marcado com lang', () => {
    expect(html).toContain('lang="pt"')
    expect(html).toContain('Algo quebrou por aqui.')
    expect(html).toContain('Something broke here.')
  })

  it('tem um h1 só, tentar de novo em cada idioma e link para a home', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toContain('Tentar de novo')
    expect(html).toContain('Try again')
    expect(html).toContain('href="/en"')
  })

  it('não mostra a mensagem do erro', () => {
    expect(html).not.toContain('segredo interno')
  })

  it('os textos vêm de src/messages, sem texto solto no arquivo', () => {
    expect(source).not.toContain('Algo quebrou')
    expect(existsSync('src/messages/pt/Error.json')).toBe(true)
    expect(existsSync('src/messages/en/Error.json')).toBe(true)
  })
})
