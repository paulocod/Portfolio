import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'

const getLocale = vi.fn<() => Promise<string>>()

vi.mock('next-intl/server', () => ({ getLocale: () => getLocale() }))
vi.mock('./rubik', () => ({ rubikGlitch: { className: 'rubik' } }))

const { generateMetadata } = await import('../app/[locale]/not-found')
const { default: NotFoundPage } = await import('./NotFoundPage')
const { routing } = await import('../i18n/routing')
const { pageTitle } = await import('../i18n/titles')

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <NotFoundPage />
    </NextIntlClientProvider>,
  )

describe('título da 404 dentro da página', () => {
  it('a página leva o próprio título, que o React mantém no head depois da hidratação', () => {
    expect(render('pt')).toContain('<title>Página não encontrada · Paulo Campos</title>')
    expect(render('en')).toContain('<title>Page not found · Paulo Campos</title>')
  })
})

describe('título da 404', () => {
  beforeEach(() => getLocale.mockReset())

  it('em português, diz que a página não foi encontrada', async () => {
    getLocale.mockResolvedValue('pt')
    expect((await generateMetadata()).title).toBe('Página não encontrada · Paulo Campos')
  })

  it('em inglês, o mesmo em inglês', async () => {
    getLocale.mockResolvedValue('en')
    expect((await generateMetadata()).title).toBe('Page not found · Paulo Campos')
  })

  it('com um idioma desconhecido, cai no padrão do site', async () => {
    getLocale.mockResolvedValue('xx')
    expect((await generateMetadata()).title).toBe(
      pageTitle(routing.defaultLocale, { key: 'notFound' }),
    )
  })
})
