import { describe, expect, it, vi } from 'vitest'
import { PAGE_SIZE } from '@/features/journal/lib/pagination'

vi.mock('@/features/journal/lib/posts', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/features/journal/lib/posts')>()
  return {
    ...original,
    getPosts: (locale: 'pt' | 'en') => {
      const all = original.getPosts(locale)
      const first = all.find((post) => post.type === 'article') ?? all[0]
      return Array.from({ length: PAGE_SIZE + 1 }, (_, index) => ({
        ...first,
        slug: `post-${index}`,
        type: index === 0 ? ('video' as const) : first.type,
      }))
    },
  }
})

const params = Promise.resolve({ locale: 'pt' })

describe('rota /journal com mais posts que uma página', () => {
  it('os metadados da primeira página apontam para a próxima', async () => {
    const { generateMetadata } = await import('@/app/[locale]/journal/page')
    const metadata = await generateMetadata({ params, searchParams: Promise.resolve({}) })
    expect(metadata.pagination).toEqual({
      next: expect.stringMatching(/\/pt\/journal\/pagina\/2$/),
    })
  })

  it('com um filtro que deixa uma página só, não há próxima', async () => {
    const { generateMetadata } = await import('@/app/[locale]/journal/page')
    const metadata = await generateMetadata({
      params,
      searchParams: Promise.resolve({ tipo: 'video' }),
    })
    expect(metadata.pagination).toBeUndefined()
  })

  it('a página 2 existe e entrega a página 2 da lista', async () => {
    const paged = await import('@/app/[locale]/journal/pagina/[page]/page')
    const element = await paged.default({
      params: Promise.resolve({ locale: 'pt', page: '2' }),
      searchParams: Promise.resolve({}),
    })
    expect(element.props.page).toBe(2)
    expect(element.props.posts).toHaveLength(PAGE_SIZE + 1)
  })
})
