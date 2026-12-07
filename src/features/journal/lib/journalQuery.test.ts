import { describe, expect, it } from 'vitest'
import { filterPosts, journalHref, parseJournalQuery } from './journalQuery'
import type { PostSummary } from './posts'

const post = (slug: string, extra: Partial<PostSummary>): PostSummary => ({
  slug,
  locale: 'pt',
  type: 'article',
  subject: 'infra',
  date: '2026-12-01',
  author: 'paulo',
  title: slug,
  summary: '',
  tags: [],
  links: [],
  readingMinutes: 1,
  ...extra,
})

const posts = [
  post('a', { title: 'Idempotência em APIs', subject: 'arquitetura' }),
  post('b', { type: 'video', title: 'Entrega na prática' }),
  post('c', { subject: 'backend', summary: 'O básico de filas' }),
]

describe('consulta do Journal na URL', () => {
  it('sem parâmetros: grade, tudo, todos os assuntos, sem busca', () => {
    expect(parseJournalQuery({})).toEqual({ view: 'grade', type: null, subject: null, q: '' })
  })

  it('lê tipo, assunto, busca e vista; ignora valores desconhecidos', () => {
    expect(
      parseJournalQuery({ tipo: 'video', assunto: 'infra', q: '  filas ', vista: 'lista' }),
    ).toEqual({ view: 'lista', type: 'video', subject: 'infra', q: 'filas' })
    expect(parseJournalQuery({ tipo: 'lab', assunto: 'lab', vista: 'mosaico' })).toEqual({
      view: 'grade',
      type: null,
      subject: null,
      q: '',
    })
  })

  it('com o mesmo parâmetro repetido, vale o último (o botão que enviou o formulário)', () => {
    expect(parseJournalQuery({ tipo: ['video', 'artigo'] }).type).toBe('artigo')
    expect(parseJournalQuery({ tipo: ['video', ''] }).type).toBeNull()
    expect(parseJournalQuery({ assunto: ['infra', 'backend'] }).subject).toBe('backend')
  })

  it('limita a busca a 80 caracteres', () => {
    expect(parseJournalQuery({ q: 'x'.repeat(200) }).q).toHaveLength(80)
  })

  it('monta o link com só o que não é padrão', () => {
    expect(journalHref('pt', { view: 'grade', type: null, subject: null, q: '' })).toBe(
      '/pt/journal',
    )
    expect(journalHref('en', { view: 'lista', type: 'video', subject: 'infra', q: 'a b' })).toBe(
      '/en/journal?tipo=video&assunto=infra&q=a+b&vista=lista',
    )
  })
})

describe('endereço de uma página da lista', () => {
  const none = { view: 'grade', type: null, subject: null, q: '' } as const

  it('a página 1 é o próprio /journal, com ou sem número', () => {
    expect(journalHref('pt', none, 1)).toBe('/pt/journal')
    expect(journalHref('pt', none)).toBe('/pt/journal')
  })

  it('da página 2 em diante vai para /journal/pagina/N', () => {
    expect(journalHref('pt', none, 2)).toBe('/pt/journal/pagina/2')
    expect(journalHref('en', none, 13)).toBe('/en/journal/pagina/13')
  })

  it('mantém os filtros na consulta, na ordem de sempre', () => {
    expect(journalHref('en', { view: 'lista', type: 'video', subject: 'infra', q: 'a b' }, 3)).toBe(
      '/en/journal/pagina/3?tipo=video&assunto=infra&q=a+b&vista=lista',
    )
  })
})

describe('filtro dos posts', () => {
  const none = { view: 'grade', type: null, subject: null, q: '' } as const

  it('sem filtro devolve tudo', () => {
    expect(filterPosts(posts, none, 'pt')).toHaveLength(3)
  })

  it('filtra por tipo e por assunto', () => {
    expect(filterPosts(posts, { ...none, type: 'video' }, 'pt').map((p) => p.slug)).toEqual(['b'])
    expect(filterPosts(posts, { ...none, type: 'artigo' }, 'pt').map((p) => p.slug)).toEqual([
      'a',
      'c',
    ])
    expect(filterPosts(posts, { ...none, subject: 'backend' }, 'pt').map((p) => p.slug)).toEqual([
      'c',
    ])
  })

  it('busca no título, no resumo e no assunto, sem diferença de caixa e acento', () => {
    expect(filterPosts(posts, { ...none, q: 'IDEMPOTENCIA' }, 'pt').map((p) => p.slug)).toEqual([
      'a',
    ])
    expect(filterPosts(posts, { ...none, q: 'basico' }, 'pt').map((p) => p.slug)).toEqual(['c'])
    expect(filterPosts(posts, { ...none, q: 'arquitetura' }, 'pt').map((p) => p.slug)).toEqual([
      'a',
    ])
    expect(filterPosts(posts, { ...none, q: 'kubernetes' }, 'pt')).toEqual([])
  })
})
