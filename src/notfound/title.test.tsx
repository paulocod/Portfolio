import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import NotFoundPage from './NotFoundPage'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <NotFoundPage />
    </NextIntlClientProvider>,
  )

describe('título da 404', () => {
  it('em português, diz que a página não foi encontrada, uma vez só', () => {
    const html = render('pt')
    expect(html).toContain('<title>Página não encontrada · Paulo Campos</title>')
    expect(html.match(/<title>/g)).toHaveLength(1)
  })

  it('em inglês, o mesmo em inglês', () => {
    const html = render('en')
    expect(html).toContain('<title>Page not found · Paulo Campos</title>')
    expect(html.match(/<title>/g)).toHaveLength(1)
  })
})
