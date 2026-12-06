import { describe, expect, it, vi } from 'vitest'
import {
  BODY_SEARCH_LIMIT,
  BODY_SEARCH_MIN,
  type BodySearchEngine,
  parseExcerpt,
  searchBody,
} from './bodySearch'

const record = (url: string, title: string, excerpt: string) => ({
  url,
  excerpt,
  meta: { title },
})

const engineWith = (records: ReturnType<typeof record>[]): BodySearchEngine => ({
  search: async () => ({
    results: records.map((data) => ({ data: async () => data })),
  }),
})

describe('parseExcerpt', () => {
  it('separa o trecho em partes comuns e partes destacadas', () => {
    expect(parseExcerpt('uma chave de <mark>idempotência</mark> por pedido')).toEqual([
      { text: 'uma chave de ', mark: false },
      { text: 'idempotência', mark: true },
      { text: ' por pedido', mark: false },
    ])
  })

  it('devolve uma parte só quando não há destaque', () => {
    expect(parseExcerpt('sem destaque')).toEqual([{ text: 'sem destaque', mark: false }])
  })

  it('desfaz as entidades que o Pagefind escapa', () => {
    expect(parseExcerpt('a &amp; b &lt;c&gt; &quot;d&quot; &#x27;e&#x27;')).toEqual([
      { text: 'a & b <c> "d" \'e\'', mark: false },
    ])
  })

  it('não cria elemento a partir de marcação que veio no texto', () => {
    const parts = parseExcerpt('&lt;img src=x onerror=alert(1)&gt; <mark>x</mark>')
    expect(parts.map((part) => part.text).join('')).toBe('<img src=x onerror=alert(1)> x')
    expect(parts.filter((part) => part.mark)).toEqual([{ text: 'x', mark: true }])
  })

  it('ignora destaque vazio', () => {
    expect(parseExcerpt('a<mark></mark>b')).toEqual([{ text: 'ab', mark: false }])
  })
})

describe('searchBody', () => {
  it('devolve título, link e trecho de cada resultado', async () => {
    const hits = await searchBody('idempotência', async () =>
      engineWith([record('/pt/journal/x', 'Título X', 'chave de <mark>idempotência</mark>')]),
    )
    expect(hits).toEqual([
      {
        url: '/pt/journal/x',
        title: 'Título X',
        excerpt: [
          { text: 'chave de ', mark: false },
          { text: 'idempotência', mark: true },
        ],
      },
    ])
  })

  it.each([
    ['/pt/journal/x.html', '/pt/journal/x'],
    ['/en/journal/x/index.html', '/en/journal/x'],
    ['/pt/journal/x', '/pt/journal/x'],
    ['/pt/journal/html-na-pratica', '/pt/journal/html-na-pratica'],
  ])('o link %s vira a rota %s', async (raw, expected) => {
    const hits = await searchBody('termo', async () => engineWith([record(raw, 'T', 'a')]))
    expect(hits?.[0].url).toBe(expected)
  })

  it('limita o número de resultados', async () => {
    const many = Array.from({ length: BODY_SEARCH_LIMIT + 4 }, (_, index) =>
      record(`/pt/journal/${index}`, `Post ${index}`, 'texto'),
    )
    const hits = await searchBody('texto', async () => engineWith(many))
    expect(hits).toHaveLength(BODY_SEARCH_LIMIT)
  })

  it('não busca termo menor que o mínimo e nem carrega o índice', async () => {
    const load = vi.fn(async () => engineWith([]))
    expect(await searchBody('a'.repeat(BODY_SEARCH_MIN - 1), load)).toEqual([])
    expect(await searchBody('   ', load)).toEqual([])
    expect(load).not.toHaveBeenCalled()
  })

  it('devolve nulo quando o índice não existe', async () => {
    const hits = await searchBody('termo', async () => {
      throw new Error('404')
    })
    expect(hits).toBeNull()
  })

  it('devolve nulo quando a busca falha', async () => {
    const hits = await searchBody('termo', async () => ({
      search: async () => {
        throw new Error('quebrou')
      },
    }))
    expect(hits).toBeNull()
  })

  it('ignora espaços nas pontas do termo', async () => {
    const search = vi.fn(async () => ({ results: [] }))
    await searchBody('  termo  ', async () => ({ search }))
    expect(search).toHaveBeenCalledWith('termo')
  })
})
