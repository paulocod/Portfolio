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
  it('o título da aba diz que a página não foi encontrada, no idioma da página', () => {
    expect(render('pt')).toContain('<title>Página não encontrada · Paulo Campos</title>')
    expect(render('en')).toContain('<title>Page not found · Paulo Campos</title>')
  })
})
