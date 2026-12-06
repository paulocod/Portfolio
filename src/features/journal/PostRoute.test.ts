import { describe, expect, it } from 'vitest'
import { getNeighbors, getPost, getPostSlugs, getPosts } from '@/features/journal/lib/posts'

const ARTICLE = 'idempotencia-em-apis-de-pagamento'
const VIDEO = 'entrega-pelo-menos-uma-vez'

describe('rota do post', () => {
  it('gera os slugs publicados nos dois idiomas e não atende outros', async () => {
    const page = await import('@/app/[locale]/journal/[slug]/page')
    expect(page.dynamicParams).toBe(false)
    const slugs = getPostSlugs()
    const params = page.generateStaticParams()
    expect(params).toHaveLength(slugs.length * 2)
    expect(params).toEqual(
      expect.arrayContaining([
        ...slugs.map((item) => ({ locale: 'pt', slug: item })),
        ...slugs.map((item) => ({ locale: 'en', slug: item })),
      ]),
    )
    expect(getPosts('pt').map((post) => post.slug)).toContain(ARTICLE)
  })

  it('o título da aba vem de Titles, pela chave post', async () => {
    const page = await import('@/app/[locale]/journal/[slug]/page')
    const post = await getPost('en', ARTICLE)
    const metadata = await page.generateMetadata({
      params: Promise.resolve({ locale: 'en', slug: ARTICLE }),
    })
    expect(metadata.title).toBe(`${post?.title} · Journal · Paulo Campos`)
    expect(metadata.description).toBe(post?.summary)
  })

  it('a página entrega ao post os vizinhos do carregador', async () => {
    const page = await import('@/app/[locale]/journal/[slug]/page')
    const element = await page.default({
      params: Promise.resolve({ locale: 'pt', slug: VIDEO }),
    })
    expect(element.props.neighbors).toEqual(getNeighbors('pt', VIDEO))
    expect(element.props.post.slug).toBe(VIDEO)
  })

  it.each(['pt', 'en'] as const)(
    'em %s, os metadados trazem o caminho do post e os alternates',
    async (locale) => {
      const page = await import('@/app/[locale]/journal/[slug]/page')
      const metadata = await page.generateMetadata({
        params: Promise.resolve({ locale, slug: ARTICLE }),
      })
      expect(metadata.alternates?.canonical).toMatch(new RegExp(`/${locale}/journal/${ARTICLE}$`))
      expect(metadata.alternates?.languages).toMatchObject({
        'pt-BR': expect.stringMatching(new RegExp(`/pt/journal/${ARTICLE}$`)),
        en: expect.stringMatching(new RegExp(`/en/journal/${ARTICLE}$`)),
      })
    },
  )

  it.each([
    ['pt', 'nao-existe'],
    ['fr', ARTICLE],
  ])('em %s, %s dá 404 nos metadados e na página', async (locale, slug) => {
    const page = await import('@/app/[locale]/journal/[slug]/page')
    const params = () => Promise.resolve({ locale, slug })
    await expect(page.generateMetadata({ params: params() })).rejects.toThrow(
      'NEXT_HTTP_ERROR_FALLBACK;404',
    )
    await expect(page.default({ params: params() })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  })
})
