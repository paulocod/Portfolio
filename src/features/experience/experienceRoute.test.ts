import { setRequestLocale } from 'next-intl/server'
import { describe, expect, it, vi } from 'vitest'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import ExperiencePage from './ExperiencePage'

vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }))

const load = () => import('@/app/[locale]/experiencia/page')

describe('rota /experiencia', () => {
  it.each(['pt', 'en'])(
    'os metadados em %s são os da página, com os alternates do idioma',
    async (locale) => {
      const page = await load()
      const metadata = await page.generateMetadata({ params: Promise.resolve({ locale }) })
      expect(metadata).toEqual(
        await localizedMetadata(Promise.resolve({ locale }), '/experiencia', { key: 'experience' }),
      )
      expect(metadata.alternates?.canonical).toMatch(new RegExp(`/${locale}/experiencia$`))
      expect(metadata.alternates?.languages).toMatchObject({
        'pt-BR': expect.stringMatching(/\/pt\/experiencia$/),
        en: expect.stringMatching(/\/en\/experiencia$/),
      })
    },
  )

  it.each(['pt', 'en'])(
    'em %s, a página fixa o idioma da requisição e entrega a página',
    async (locale) => {
      const page = await load()
      vi.mocked(setRequestLocale).mockClear()
      const element = await page.default({ params: Promise.resolve({ locale }) })
      expect(setRequestLocale).toHaveBeenCalledExactlyOnceWith(locale)
      expect(element.type).toBe(ExperiencePage)
    },
  )

  it('idioma desconhecido dá 404 nos metadados e na página, sem fixar o idioma', async () => {
    const page = await load()
    vi.mocked(setRequestLocale).mockClear()
    const params = Promise.resolve({ locale: 'fr' })
    await expect(page.generateMetadata({ params })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    await expect(page.default({ params })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    expect(setRequestLocale).not.toHaveBeenCalled()
  })
})
