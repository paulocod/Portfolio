import { setRequestLocale } from 'next-intl/server'
import { describe, expect, it, vi } from 'vitest'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import AboutPage from './AboutPage'

vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }))

describe('rota /sobre', () => {
  it('os metadados são os do Sobre, com os alternates do idioma', async () => {
    const page = await import('@/app/[locale]/sobre/page')
    for (const locale of ['pt', 'en']) {
      const params = Promise.resolve({ locale })
      expect(await page.generateMetadata({ params })).toEqual(
        await localizedMetadata(Promise.resolve({ locale }), '/sobre', { key: 'about' }),
      )
    }
    const metadata = await page.generateMetadata({ params: Promise.resolve({ locale: 'en' }) })
    expect(metadata.alternates?.canonical).toMatch(/\/en\/sobre$/)
  })

  it('a página fixa o idioma da requisição e entrega o Sobre', async () => {
    const page = await import('@/app/[locale]/sobre/page')
    const element = await page.default({ params: Promise.resolve({ locale: 'en' }) })
    expect(setRequestLocale).toHaveBeenCalledWith('en')
    expect(element.type).toBe(AboutPage)
  })

  it('idioma desconhecido não renderiza a página', async () => {
    const page = await import('@/app/[locale]/sobre/page')
    await expect(page.default({ params: Promise.resolve({ locale: 'fr' }) })).rejects.toThrow(
      'NEXT_HTTP_ERROR_FALLBACK;404',
    )
  })
})
