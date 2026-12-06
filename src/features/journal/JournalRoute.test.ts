import { describe, expect, it } from 'vitest'
import { parseJournalQuery } from '@/features/journal/lib/journalQuery'
import { getPosts } from '@/features/journal/lib/posts'
import JournalPage from '@/features/journal/list/JournalPage'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'

const load = () => import('@/app/[locale]/journal/page')

describe('rota /journal', () => {
  it.each(['pt', 'en'])(
    'os metadados em %s são os do Journal, com os alternates do idioma',
    async (locale) => {
      const page = await load()
      const metadata = await page.generateMetadata({ params: Promise.resolve({ locale }) })
      expect(metadata).toEqual(
        await localizedMetadata(Promise.resolve({ locale }), '/journal', { key: 'journal' }),
      )
      expect(metadata.alternates?.canonical).toMatch(new RegExp(`/${locale}/journal$`))
    },
  )

  it.each(['pt', 'en'] as const)(
    'em %s, a página entrega os posts do idioma e a busca lida',
    async (locale) => {
      const page = await load()
      const element = await page.default({
        params: Promise.resolve({ locale }),
        searchParams: Promise.resolve({ vista: 'lista', q: ' redis ' }),
      })
      expect(element.type).toBe(JournalPage)
      expect(element.props.posts).toEqual(getPosts(locale))
      expect(element.props.query).toEqual(parseJournalQuery({ vista: 'lista', q: ' redis ' }))
      expect(element.props.query.view).toBe('lista')
    },
  )

  it('idioma desconhecido dá 404 nos metadados e na página', async () => {
    const page = await load()
    const params = Promise.resolve({ locale: 'fr' })
    await expect(page.generateMetadata({ params })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    await expect(page.default({ params, searchParams: Promise.resolve({}) })).rejects.toThrow(
      'NEXT_HTTP_ERROR_FALLBACK;404',
    )
  })
})
