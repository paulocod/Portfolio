import { readdirSync, statSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { getPostSlugs } from '@/features/journal/lib/posts'
import { getProjects } from '@/lib/content/projects'
import { publishedJournalSlugs } from '../../../journal.config.ts'
import { JOURNAL_PAGE_SEGMENT, NOT_FOUND_SEGMENT, notFoundTarget } from './knownRoutes'

const slug = getProjects('pt')[0].slug

const post = getPostSlugs()[0]

describe('rotas que existem', () => {
  it.each([
    '/',
    '/pt',
    '/en',
    '/pt/',
    '/en/sobre',
    '/pt/projetos',
    '/pt/experiencia',
    '/en/journal',
    '/pt/contato',
    '/pt/contato/',
    '/pt/ai-policy',
    '/en/ai-policy/',
    '/pt/journal',
    `/pt/journal/${post}`,
    `/en/journal/${post}/`,
    `/pt/journal/${post}.md`,
    `/en/journal/${post}.md`,
    '/pt/journal/feed.xml',
    '/en/journal/feed.xml',
    '/pt/journal/pagina/2',
    '/en/journal/pagina/10/',
    '/pt/journal/pagina/1',
    '/pt/opengraph-image',
    '/en/opengraph-image',
    `/pt/journal/${post}/opengraph-image`,
    `/en/journal/${post}/opengraph-image`,
  ])('%s segue para a página', (pathname) => {
    expect(notFoundTarget(pathname)).toBeNull()
  })
})

describe('rotas sem idioma válido mostram a 404 no idioma padrão', () => {
  it.each(['/xx', '/projetos', '/sobre', '/PT', '/pt-BR/sobre', '/xx/yy/zz'])('%s', (pathname) => {
    expect(notFoundTarget(pathname)).toBe(`/en/${NOT_FOUND_SEGMENT}`)
  })
})

describe('rotas inexistentes com idioma válido mostram a 404 no idioma da URL', () => {
  it.each([
    ['/pt/xx', 'pt'],
    ['/en/zz/yy', 'en'],
    ['/pt/sobre/extra', 'pt'],
    ['/pt/ai-policy/extra', 'pt'],
    ['/pt/projetos/inexistente', 'pt'],
    [`/pt/projetos/${slug}`, 'pt'],
    [`/en/projetos/${slug}/`, 'en'],
    [`/en/projetos/${slug}/extra`, 'en'],
    ['/pt/projetos/a/b', 'pt'],
    ['/pt/journal/nao-existe', 'pt'],
    ['/pt/journal/pagina', 'pt'],
    ['/pt/journal/pagina/0', 'pt'],
    ['/en/journal/pagina/abc', 'en'],
    ['/pt/journal/pagina/-1', 'pt'],
    ['/pt/journal/pagina/1.5', 'pt'],
    ['/pt/journal/pagina/02', 'pt'],
    ['/pt/journal/pagina/2/extra', 'pt'],
    ['/pt/journal/pagina/2.md', 'pt'],
    ['/pt/sobre/pagina/2', 'pt'],
    [`/en/journal/${post}/extra`, 'en'],
    ['/en/journal/feed.json', 'en'],
    ['/pt/journal/nao-existe.md', 'pt'],
    [`/en/journal/${post}.md/extra`, 'en'],
    [`/pt/journal/${post}.markdown`, 'pt'],
    [`/pt/journal/${post}/markdown`, 'pt'],
    ['/pt/sobre.md', 'pt'],
    ['/pt/journal/feed.xml.md', 'pt'],
    ['/pt/sobre/opengraph-image', 'pt'],
    ['/pt/journal/nao-existe/opengraph-image', 'pt'],
    [`/en/journal/${post}/opengraph-image/extra`, 'en'],
  ])('%s', (pathname, locale) => {
    expect(notFoundTarget(pathname)).toBe(`/${locale}/${NOT_FOUND_SEGMENT}`)
  })

  it('a própria página de 404 não é uma rota que existe: o endereço dela também dá 404', () => {
    expect(notFoundTarget(`/pt/${NOT_FOUND_SEGMENT}`)).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
  })
})

describe('a tabela de rotas acompanha as páginas de app/[locale]', () => {
  const root = 'src/app/[locale]'

  const pagesUnder = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = `${dir}/${name}`
      if (statSync(path).isDirectory()) return pagesUnder(path)
      return name === 'page.tsx' ? [dir.slice(root.length)] : []
    })

  const concrete = (route: string) =>
    route
      .split('/')
      .map((segment, index, all) => {
        if (!segment.startsWith('[')) return segment
        if (all[index - 1] === JOURNAL_PAGE_SEGMENT) return '2'
        return all[index - 1] === 'journal' ? post : slug
      })
      .join('/')

  const pages = pagesUnder(root)

  it('o proxy reconhece toda página, inclusive as aninhadas e as dinâmicas', () => {
    for (const page of pages) {
      const url = `/en${concrete(page)}`
      const expected = page === `/${NOT_FOUND_SEGMENT}` ? url : null
      expect(notFoundTarget(url), `a página ${page} não está na tabela de rotas`).toBe(expected)
    }
  })
})

describe('slugs publicados lidos da variável de ambiente', () => {
  it('uma troca da lista entre duas chamadas vale já na segunda', () => {
    vi.stubEnv('JOURNAL_SLUGS', 'primeiro,segundo')
    expect(notFoundTarget('/pt/journal/primeiro')).toBeNull()
    expect(notFoundTarget('/pt/journal/terceiro')).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
    vi.stubEnv('JOURNAL_SLUGS', 'terceiro')
    expect(notFoundTarget('/pt/journal/terceiro')).toBeNull()
    expect(notFoundTarget('/pt/journal/primeiro')).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
    vi.unstubAllEnvs()
  })

  it('sem a variável, nenhum slug existe', () => {
    vi.stubEnv('JOURNAL_SLUGS', '')
    expect(notFoundTarget('/pt/journal/qualquer')).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
    vi.unstubAllEnvs()
  })

  it('o slug procurado tem de ser igual, não só parte de outro', () => {
    vi.stubEnv('JOURNAL_SLUGS', 'filas-em-dez-minutos')
    expect(notFoundTarget('/pt/journal/filas')).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
    expect(notFoundTarget('/pt/journal/filas-em-dez-minutos')).toBeNull()
    vi.unstubAllEnvs()
  })
})

describe('imagem de compartilhamento do Journal', () => {
  it('o slug que não existe dá 404 e o publicado passa', () => {
    vi.stubEnv('JOURNAL_SLUGS', publishedJournalSlugs('src/features/journal/fixtures/ok').join(','))
    expect(notFoundTarget('/pt/journal/nao-existe/opengraph-image')).toBe(
      `/pt/${NOT_FOUND_SEGMENT}`,
    )
    expect(notFoundTarget('/pt/journal/nao-existe')).toBe(`/pt/${NOT_FOUND_SEGMENT}`)
    expect(notFoundTarget('/en/journal/primeiro/opengraph-image')).toBeNull()
    vi.unstubAllEnvs()
  })
})
