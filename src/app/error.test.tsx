import { NextIntlClientProvider } from 'next-intl'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { visibleText } from '../components/layout/testHtml'
import { en, pt } from '../messages'
import LocaleError from './[locale]/error'

const render = (locale: 'en' | 'pt') =>
  renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <LocaleError error={new Error('segredo interno')} retry={vi.fn()} />
    </NextIntlClientProvider>,
  )

describe.each([
  ['pt', 'Algo quebrou por aqui.', 'Tentar de novo', 'ou voltar à Home'],
  ['en', 'Something broke here.', 'Try again', 'or back to Home'],
] as const)('error.tsx em %s', (locale, heading, retry, home) => {
  const html = render(locale)

  it('tem um h1 só, com a mensagem genérica', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe(heading)
  })

  it('oferece tentar de novo num botão e voltar à Home com o prefixo do idioma', () => {
    expect(html).toMatch(new RegExp(`<button[^>]*type="button"[^>]*>${retry}</button>`))
    expect(html).toContain(`href="/${locale}"`)
    expect(visibleText(html)).toContain(home)
  })

  it('não mostra a mensagem do erro', () => {
    expect(html).not.toContain('segredo interno')
  })
})
