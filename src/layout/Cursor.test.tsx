import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import Cursor, { CursorRing } from './Cursor'

const withIntl = (locale: 'en' | 'pt', node: React.ReactNode) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      {node}
    </NextIntlClientProvider>,
  )

describe('Cursor no servidor', () => {
  it('não renderiza nada: ponteiro fino só se sabe no cliente', () => {
    expect(withIntl('pt', <Cursor />)).toBe('')
  })
})

describe('anel do cursor', () => {
  it('é decorativo, escondido e no modo padrão', () => {
    const html = withIntl('pt', <CursorRing />)
    expect(html).toContain('class="cursor"')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('data-mode="default"')
    expect(html).toContain('data-visible="false"')
  })

  it('o rótulo VER vem das mensagens, no idioma da página', () => {
    expect(withIntl('pt', <CursorRing />)).toContain('>VER<')
    expect(withIntl('en', <CursorRing />)).toContain('>VIEW<')
  })

  it('o módulo é de cliente e não usa biblioteca de animação', () => {
    const source = readFileSync('src/layout/Cursor.tsx', 'utf8')
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toMatch(/gsap|framer-motion/)
  })
})
