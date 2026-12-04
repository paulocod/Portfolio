import { describe, expect, it } from 'vitest'
import { getCaseSlugs } from '@/lib/content/projects'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import CasePage from './CasePage'

const SLUG = 'plataforma-de-servicos'

const load = () => import('@/app/[locale]/projetos/[slug]/page')

const params = (locale: string, slug: string) => Promise.resolve({ locale, slug })

describe('rota do estudo de caso', () => {
  it('gera só os casos, nos dois idiomas, e não atende outros', async () => {
    const page = await load()
    expect(page.dynamicParams).toBe(false)
    const slugs = getCaseSlugs()
    const params = page.generateStaticParams()
    expect(params).toHaveLength(slugs.length * 2)
    expect(params).toEqual(
      expect.arrayContaining([
        ...slugs.map((slug) => ({ locale: 'pt', slug })),
        ...slugs.map((slug) => ({ locale: 'en', slug })),
      ]),
    )
    expect(slugs).not.toContain('projeto-pessoal')
  })

  it('os metadados são os do caso, com o caminho e os alternates do idioma', async () => {
    const page = await load()
    for (const locale of ['pt', 'en']) {
      expect(await page.generateMetadata({ params: params(locale, SLUG) })).toEqual(
        await localizedMetadata(params(locale, SLUG), `/projetos/${SLUG}`, {
          key: 'case',
          slug: SLUG,
        }),
      )
    }
    const metadata = await page.generateMetadata({ params: params('en', SLUG) })
    expect(metadata.alternates?.canonical).toMatch(new RegExp(`/en/projetos/${SLUG}$`))
  })

  it('a página entrega o caso do slug', async () => {
    const page = await load()
    for (const slug of getCaseSlugs()) {
      const element = await page.default({ params: params('pt', slug) })
      expect(element.type).toBe(CasePage)
      expect(element.props.slug).toBe(slug)
    }
  })

  it.each(['projeto-pessoal', 'nao-existe'])(
    '%s dá 404 nos metadados e na página',
    async (slug) => {
      const page = await load()
      await expect(page.generateMetadata({ params: params('pt', slug) })).rejects.toThrow(
        'NEXT_HTTP_ERROR_FALLBACK;404',
      )
      await expect(page.default({ params: params('pt', slug) })).rejects.toThrow(
        'NEXT_HTTP_ERROR_FALLBACK;404',
      )
    },
  )
})
