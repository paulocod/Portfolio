import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../../messages'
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

  it.each(['pt', 'en'] as const)('em %s, traz a descrição do idioma e não é indexada', (locale) => {
    const html = render(locale)
    const description = (locale === 'pt' ? pt : en).Seo.Descriptions.notFound
    expect(html).toContain(`<meta name="description" content="${description}"/>`)
    expect(html).toContain('<meta name="robots" content="noindex"/>')
  })
})
