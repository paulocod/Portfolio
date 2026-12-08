import { describe, expect, it } from 'vitest'
import type { PostSummary } from '@/lib/content/journalPost'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { messages } from '@/messages'
import { type JournalQuery, parseJournalQuery } from './journalQuery'
import { journalPageMetadata, resolveJournalPage } from './pageEntry'
import { PAGE_SIZE } from './pagination'
import { getPosts } from './posts'

const NOT_FOUND = 'NEXT_HTTP_ERROR_FALLBACK;404'

const none: JournalQuery = parseJournalQuery({})

const posts = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    ...(getPosts('pt').find((post) => post.type === 'article') as PostSummary),
    slug: `post-${index}`,
  }))

describe('resolveJournalPage', () => {
  it('devolve a página pedida e o total de páginas', () => {
    expect(resolveJournalPage(posts(PAGE_SIZE * 2 + 1), 'pt', '2', none)).toEqual({
      page: 2,
      pages: 3,
    })
  })

  it('a última página existe', () => {
    expect(resolveJournalPage(posts(PAGE_SIZE + 1), 'pt', '2', none)).toEqual({
      page: 2,
      pages: 2,
    })
  })

  it('além da última dá 404', () => {
    expect(() => resolveJournalPage(posts(PAGE_SIZE + 1), 'pt', '3', none)).toThrow(NOT_FOUND)
    expect(() => resolveJournalPage(posts(PAGE_SIZE), 'pt', '2', none)).toThrow(NOT_FOUND)
  })

  it.each(['0', '-1', '02', 'x', ''])('o número %j dá 404', (raw) => {
    expect(() => resolveJournalPage(posts(PAGE_SIZE * 3), 'pt', raw, none)).toThrow(NOT_FOUND)
  })

  it('a página 1 redireciona, com a consulta', () => {
    const query = parseJournalQuery({ tipo: 'video', q: 'fila' })
    expect(() => resolveJournalPage(posts(PAGE_SIZE * 3), 'en', '1', query)).toThrow(
      expect.objectContaining({
        digest: expect.stringMatching(
          /^NEXT_REDIRECT;replace;\/en\/journal\?tipo=video&q=fila;308;/,
        ),
      }),
    )
  })

  it('a paginação conta o resultado filtrado, não o total', () => {
    const query = parseJournalQuery({ tipo: 'video' })
    const all = posts(PAGE_SIZE * 3)
    expect(() => resolveJournalPage(all, 'pt', '2', query)).toThrow(NOT_FOUND)
  })
})

describe('journalPageMetadata', () => {
  it('a página 2 tem canonical próprio, título com a página e links prev e next', async () => {
    const metadata = await journalPageMetadata('pt', { page: 2, pages: 3 })
    const base = await localizedMetadata(Promise.resolve({ locale: 'pt' }), '/journal/pagina/2', {
      key: 'journal',
    })
    expect(metadata.alternates?.canonical).toMatch(/\/pt\/journal\/pagina\/2$/)
    expect(metadata.alternates).toEqual(base.alternates)
    expect(metadata.title).toBe(
      `${base.title} · ${messages.pt.Journal.Pagination.TitleSuffix.replace('{page}', '2')}`,
    )
    expect(metadata.pagination).toEqual({
      previous: expect.stringMatching(/\/pt\/journal$/),
      next: expect.stringMatching(/\/pt\/journal\/pagina\/3$/),
    })
  })

  it('a página 1 é o /journal, sem sufixo no título e só com a próxima', async () => {
    const metadata = await journalPageMetadata('pt', { page: 1, pages: 2 })
    const base = await localizedMetadata(Promise.resolve({ locale: 'pt' }), '/journal', {
      key: 'journal',
    })
    expect(metadata.alternates).toEqual(base.alternates)
    expect(metadata.title).toBe(base.title)
    expect(metadata.pagination).toEqual({
      next: expect.stringMatching(/\/pt\/journal\/pagina\/2$/),
    })
  })

  it('com uma página só, os metadados são exatamente os do /journal', async () => {
    const metadata = await journalPageMetadata('en', { page: 1, pages: 1 })
    expect(metadata).toEqual(
      await localizedMetadata(Promise.resolve({ locale: 'en' }), '/journal', { key: 'journal' }),
    )
    expect(metadata.pagination).toBeUndefined()
  })

  it('em inglês o título usa o texto em inglês', async () => {
    const metadata = await journalPageMetadata('en', { page: 3, pages: 3 })
    expect(String(metadata.title)).toMatch(/ · Page 3$/)
    expect(metadata.pagination).toEqual({
      previous: expect.stringMatching(/\/en\/journal\/pagina\/2$/),
    })
  })
})
