import { describe, expect, it } from 'vitest'
import { PAGE_SIZE, pageCount, paginate, paginationLinks, parsePage } from './pagination'

const items = (count: number) => Array.from({ length: count }, (_, index) => index + 1)

describe('PAGE_SIZE', () => {
  it('são 20 posts por página', () => {
    expect(PAGE_SIZE).toBe(20)
  })
})

describe('parsePage', () => {
  it.each([
    ['1', 1],
    ['2', 2],
    ['10', 10],
    ['999', 999],
  ])('aceita o número inteiro positivo %s', (raw, expected) => {
    expect(parsePage(raw)).toBe(expected)
  })

  it.each(['0', '-1', '1.5', '02', '+2', ' 2', '2 ', '2a', 'a', '', '1e3', '0x10', '９'])(
    'recusa %j',
    (raw) => {
      expect(parsePage(raw)).toBeNull()
    },
  )

  it('recusa número grande demais para ser inteiro seguro', () => {
    expect(parsePage('9'.repeat(30))).toBeNull()
  })
})

describe('pageCount', () => {
  it.each([
    [0, 1],
    [1, 1],
    [20, 1],
    [21, 2],
    [40, 2],
    [41, 3],
  ])('com %i posts há %i página(s)', (total, pages) => {
    expect(pageCount(total)).toBe(pages)
  })

  it('usa o tamanho de página informado', () => {
    expect(pageCount(7, 3)).toBe(3)
  })
})

describe('paginate', () => {
  it('devolve os primeiros 20 na página 1', () => {
    const slice = paginate(items(45), 1)
    expect(slice?.items).toEqual(items(20))
    expect(slice).toMatchObject({ page: 1, pages: 3 })
  })

  it('devolve o intervalo certo nas páginas do meio e a sobra na última', () => {
    expect(paginate(items(45), 2)?.items).toEqual(items(40).slice(20))
    expect(paginate(items(45), 3)?.items).toEqual([41, 42, 43, 44, 45])
  })

  it('com um número exato de posts, a última página é cheia e não há uma vazia', () => {
    expect(paginate(items(40), 2)?.items).toHaveLength(20)
    expect(paginate(items(40), 3)).toBeNull()
  })

  it('página além do total é nula', () => {
    expect(paginate(items(45), 4)).toBeNull()
    expect(paginate(items(45), 99)).toBeNull()
  })

  it('página menor que 1 é nula', () => {
    expect(paginate(items(5), 0)).toBeNull()
    expect(paginate(items(5), -1)).toBeNull()
  })

  it('sem posts, a página 1 existe e é vazia', () => {
    expect(paginate([], 1)).toEqual({ items: [], page: 1, pages: 1 })
    expect(paginate([], 2)).toBeNull()
  })

  it('usa o tamanho de página informado', () => {
    expect(paginate(items(7), 3, 3)).toEqual({ items: [7], page: 3, pages: 3 })
  })

  it('não altera a lista de entrada', () => {
    const list = items(30)
    paginate(list, 2)
    expect(list).toEqual(items(30))
  })
})

describe('paginationLinks', () => {
  const site = 'https://exemplo.dev'

  it('na primeira página só há a próxima', () => {
    expect(paginationLinks(site, 'pt', 1, 3)).toEqual({
      next: 'https://exemplo.dev/pt/journal/pagina/2',
    })
  })

  it('no meio há anterior e próxima', () => {
    expect(paginationLinks(site, 'en', 2, 3)).toEqual({
      previous: 'https://exemplo.dev/en/journal',
      next: 'https://exemplo.dev/en/journal/pagina/3',
    })
  })

  it('a anterior da página 3 é a página 2', () => {
    expect(paginationLinks(site, 'pt', 3, 4).previous).toBe(
      'https://exemplo.dev/pt/journal/pagina/2',
    )
  })

  it('na última só há a anterior', () => {
    expect(paginationLinks(site, 'pt', 3, 3)).toEqual({
      previous: 'https://exemplo.dev/pt/journal/pagina/2',
    })
  })

  it('com uma página só, não há nenhum', () => {
    expect(paginationLinks(site, 'pt', 1, 1)).toEqual({})
  })
})
