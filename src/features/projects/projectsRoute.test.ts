import { describe, expect, it } from 'vitest'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import ProjectsPage from './ProjectsPage'

const load = () => import('@/app/[locale]/projetos/page')

describe('rota /projetos', () => {
  it.each(['pt', 'en'])(
    'os metadados em %s são os de Projetos, com os alternates do idioma',
    async (locale) => {
      const page = await load()
      const metadata = await page.generateMetadata({ params: Promise.resolve({ locale }) })
      expect(metadata).toEqual(
        await localizedMetadata(Promise.resolve({ locale }), '/projetos', { key: 'projects' }),
      )
      expect(metadata.alternates?.canonical).toMatch(new RegExp(`/${locale}/projetos$`))
    },
  )

  it('idioma desconhecido dá 404 nos metadados', async () => {
    const page = await load()
    await expect(
      page.generateMetadata({ params: Promise.resolve({ locale: 'fr' }) }),
    ).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  })

  it.each([
    [{}, { view: 'grade', theme: null }],
    [
      { vista: 'lista', tema: 'mobile' },
      { view: 'lista', theme: 'mobile' },
    ],
    [
      { vista: 'mosaico', tema: 'nada' },
      { view: 'grade', theme: null },
    ],
  ])('a página entrega a ProjectsPage com a busca %o lida como %o', async (search, query) => {
    const page = await load()
    const element = await page.default({ searchParams: Promise.resolve(search) })
    expect(element.type).toBe(ProjectsPage)
    expect(element.props.query).toEqual(query)
  })
})
