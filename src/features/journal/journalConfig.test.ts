import { describe, expect, it } from 'vitest'
import { getPostSlugs } from '@/features/journal/lib/posts'
import { publishedJournalSlugs } from '../../../journal.config.ts'

describe('slugs do Journal no build', () => {
  it('a lista do build é a mesma do carregador', () => {
    expect([...publishedJournalSlugs()].sort()).toEqual([...getPostSlugs()].sort())
    expect(publishedJournalSlugs('src/features/journal/fixtures/ok').sort()).toEqual([
      'primeiro',
      'video',
    ])
  })
})
