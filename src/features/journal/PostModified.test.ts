import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPosts } from '@/features/journal/lib/posts'

const current = vi.hoisted(() => ({ updatedAt: undefined as string | undefined }))

vi.mock('@/features/journal/lib/posts', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/features/journal/lib/posts')>()
  return {
    ...original,
    getPost: async (locale: 'pt' | 'en', slug: string) => {
      const post = await original.getPost(locale, slug)
      return post && { ...post, date: '2026-12-01', updatedAt: current.updatedAt }
    },
  }
})

const slug = getPosts('pt')[0].slug

const metadata = async () => {
  const page = await import('@/app/[locale]/journal/[slug]/page')
  return page.generateMetadata({ params: Promise.resolve({ locale: 'pt', slug }) })
}

describe('metadados do post com updatedAt', () => {
  beforeEach(() => {
    current.updatedAt = undefined
  })

  it('com updatedAt, o Open Graph leva modifiedTime com essa data', async () => {
    current.updatedAt = '2026-12-05'
    expect((await metadata()).openGraph).toMatchObject({
      publishedTime: '2026-12-01',
      modifiedTime: '2026-12-05',
    })
  })

  it('sem updatedAt, não há modifiedTime', async () => {
    expect((await metadata()).openGraph).not.toHaveProperty('modifiedTime')
    expect((await metadata()).openGraph).toMatchObject({ publishedTime: '2026-12-01' })
  })
})
