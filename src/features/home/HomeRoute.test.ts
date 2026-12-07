import { describe, expect, it, vi } from 'vitest'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'

vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }))

const load = () => import('@/app/[locale]/page')

describe('rota da Home', () => {
  it.each(['pt', 'en'])(
    'os metadados em %s são os da Home, na raiz do idioma',
    async (locale) => {
      const page = await load()
      const metadata = await page.generateMetadata({ params: Promise.resolve({ locale }) })
      expect(metadata).toEqual(
        await localizedMetadata(Promise.resolve({ locale }), '', { key: 'home' }),
      )
      expect(metadata.alternates?.canonical).toMatch(new RegExp(`/${locale}$`))
    },
    30_000,
  )

  it('idioma desconhecido dá 404 nos metadados e na página', async () => {
    const page = await load()
    const params = Promise.resolve({ locale: 'fr' })
    await expect(page.generateMetadata({ params })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    await expect(page.default({ params })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  })
})
