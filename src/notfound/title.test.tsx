import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'

vi.mock('@/notfound/rubik', () => ({ rubikGlitch: { className: 'rubik' } }))

const { generateMetadata } = await import('../app/[locale]/nao-encontrada/page')
const { default: NotFoundPage } = await import('./NotFoundPage')

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <NotFoundPage />
    </NextIntlClientProvider>,
  )

const metadata = (locale: string) => generateMetadata({ params: Promise.resolve({ locale }) })

describe('título da 404', () => {
  it('a página não leva um <title> próprio: o título vem só dos metadados, sem duplicata', () => {
    expect(render('pt')).not.toContain('<title>')
    expect(render('en')).not.toContain('<title>')
  })

  it('em português, diz que a página não foi encontrada', async () => {
    expect((await metadata('pt')).title).toBe('Página não encontrada · Paulo Campos')
  })

  it('em inglês, o mesmo em inglês', async () => {
    expect((await metadata('en')).title).toBe('Page not found · Paulo Campos')
  })

  it('não é indexada', async () => {
    expect((await metadata('pt')).robots).toEqual({ index: false, follow: false })
  })

  it('com um idioma inválido, responde 404 em vez de inventar um título', async () => {
    let error: { digest?: string } | undefined
    try {
      await metadata('xx')
    } catch (caught) {
      error = caught as { digest?: string }
    }
    expect(error?.digest).toContain('404')
  })
})
