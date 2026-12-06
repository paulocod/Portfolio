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

  it('o build leva os arquivos do Journal junto das rotas que os leem em tempo de execução', async () => {
    const { default: config } = await import('../../../next.config.ts')
    expect(config.outputFileTracingIncludes?.['/**']).toEqual(['./content/journal/**/*'])
  })
})
