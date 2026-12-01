import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { publishedJournalSlugs } from '../../journal.config.mjs'
import { getPostSlugs } from './posts'

describe('slugs do Journal no build', () => {
  it('a lista do build é a mesma do carregador, sem rascunho', () => {
    expect([...publishedJournalSlugs()].sort()).toEqual([...getPostSlugs()].sort())
    expect(publishedJournalSlugs('src/journal/fixtures/ok').sort()).toEqual(['primeiro', 'video'])
  })

  it('o next.config passa a lista ao proxy por JOURNAL_SLUGS', () => {
    const config = readFileSync('next.config.mjs', 'utf8')
    expect(config).toContain("JOURNAL_SLUGS: publishedJournalSlugs().join(',')")
  })

  it('o build leva os arquivos do Journal junto das rotas que os leem em tempo de execução', async () => {
    const { default: config } = await import('../../next.config.mjs')
    expect(config.outputFileTracingIncludes?.['/**']).toEqual(['./content/journal/**/*'])
  })
})
