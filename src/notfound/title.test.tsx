import { readFileSync } from 'node:fs'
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
  const route = readFileSync('src/app/[locale]/not-found.tsx', 'utf8')

  it('a rota declara o título pelo generateMetadata, no idioma da requisição', () => {
    expect(route).toContain('export const generateMetadata')
    expect(route).toContain("from 'next-intl/server'")
    expect(route).toContain("pageTitle(locale, 'notFound')")
  })

  it('a página não repete o título dentro do corpo', () => {
    expect(render('pt')).not.toContain('<title>')
    expect(render('en')).not.toContain('<title>')
  })
})
