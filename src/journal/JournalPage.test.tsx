import { existsSync, readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import JournalPage from './JournalPage'
import type { JournalQuery } from './journalQuery'
import { getPosts } from './posts'

const none: JournalQuery = { view: 'grade', type: null, subject: null, q: '' }

const render = (locale: 'en' | 'pt', query: JournalQuery = none) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <JournalPage query={query} posts={getPosts(locale)} />
    </NextIntlClientProvider>,
  )

const block = (html: string, pattern: RegExp) => pattern.exec(html)?.[0] ?? ''

const all = getPosts('pt')

const featureOf = (html: string) => block(html, /<article class="post-feature"[\s\S]*?<\/article>/)

const gridOf = (html: string) => block(html, /<ul class="journal__grid"[\s\S]*?<\/ul>/)

const listOf = (html: string) => block(html, /<ul class="journal__list[^"]*"[\s\S]*?<\/ul>/)

const formOf = (html: string) => block(html, /<form\b[\s\S]*?<\/form>/)

const tags = (html: string, tag: string) => html.match(new RegExp(`<${tag}\\b[^>]*>`, 'g')) ?? []

const has = (html: string, tag: string, ...attributes: string[]) =>
  tags(html, tag).some((found) => attributes.every((attribute) => found.includes(attribute)))

describe('cabeçalho', () => {
  const html = render('pt')

  it('um h1 só, "Conteúdo" em português e "Journal" em inglês, com a etiqueta e o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(block(html, /<h1[\s\S]*?<\/h1>/))).toBe('Conteúdo')
    expect(visibleText(block(render('en'), /<h1[\s\S]*?<\/h1>/))).toBe('Journal')
    expect(visibleText(html)).toContain('05 — Conteúdo · 記事')
    expect(html).toContain('<span lang="ja">記事</span>')
  })

  it('RSS do idioma como link e newsletter só como "em breve", sem link', () => {
    expect(html).toMatch(/<a [^>]*href="\/pt\/journal\/feed\.xml"[^>]*>RSS<\/a>/)
    expect(render('en')).toContain('href="/en/journal/feed.xml"')
    expect(visibleText(html)).toContain('Newsletter · em breve')
    expect(html).not.toMatch(/<a [^>]*>Newsletter/)
  })
})

describe('filtros sem JavaScript', () => {
  const form = formOf(render('pt'))

  it('um formulário GET para a própria rota, com busca, tipo, assunto e vista', () => {
    expect(has(form, 'form', 'method="get"', 'action="/pt/journal#journal-filtros"')).toBe(true)
    expect(has(form, 'input', 'type="search"', 'name="q"')).toBe(true)
    expect(has(form, 'button', 'type="submit"', 'name="tipo"', 'value="video"')).toBe(true)
    expect(has(form, 'button', 'type="submit"', 'name="assunto"', 'value="arquitetura"')).toBe(true)
    expect(has(form, 'button', 'type="submit"', 'name="vista"', 'value="lista"')).toBe(true)
  })

  it('o primeiro botão de envio é o de buscar, para o Enter na busca não trocar filtro', () => {
    const first = block(form, /<button\b[^>]*>[\s\S]*?<\/button>/)
    expect(first).not.toContain('name=')
    expect(visibleText(first)).toBe('Buscar')
  })

  it('tipo com Tudo, Artigos e Vídeos; assunto com Todos e os assuntos do arquivo de dados; sem Lab', () => {
    const text = visibleText(form.replace(/></g, '> <'))
    for (const label of ['Tudo', 'Artigos', 'Vídeos', 'Todos', 'Arquitetura', 'Infra', 'Backend'])
      expect(text).toContain(label)
    expect(text).not.toMatch(/\bLab\b/)
  })

  it('o estado atual vem marcado e sobrevive ao próximo envio', () => {
    const query: JournalQuery = { view: 'lista', type: 'video', subject: 'infra', q: 'fila' }
    const html = formOf(render('pt', query))
    expect(has(html, 'button', 'aria-pressed="true"', 'name="tipo"', 'value="video"')).toBe(true)
    expect(has(html, 'button', 'aria-pressed="true"', 'name="assunto"', 'value="infra"')).toBe(true)
    expect(has(html, 'input', 'type="hidden"', 'name="tipo"', 'value="video"')).toBe(true)
    expect(has(html, 'input', 'type="hidden"', 'name="assunto"', 'value="infra"')).toBe(true)
    expect(has(html, 'input', 'type="hidden"', 'name="vista"', 'value="lista"')).toBe(true)
    expect(has(html, 'input', 'name="q"', 'value="fila"')).toBe(true)
    const order = html.indexOf('type="hidden" name="tipo"') < html.indexOf('>Tudo<')
    expect(order).toBe(true)
  })

  it('Tudo e Todos limpam o grupo com valor vazio', () => {
    expect(form).toMatch(/<button [^>]*value=""[^>]*name="tipo"[^>]*>Tudo<\/button>/)
    expect(form).toMatch(/<button [^>]*value=""[^>]*name="assunto"[^>]*>Todos<\/button>/)
  })
})

describe('grade', () => {
  const html = render('pt')

  it('o mais recente em destaque e os outros em cartões', () => {
    const feature = featureOf(html)
    expect(visibleText(feature)).toContain(all[0].title)
    expect(visibleText(feature)).toContain('Mais recente')
    expect(visibleText(feature)).toContain(`${all[0].readingMinutes} min`)
    expect(visibleText(feature)).toContain(all[0].summary)
    const cards = [...gridOf(html).matchAll(/<li\b[\s\S]*?<\/li>/g)]
    expect(cards).toHaveLength(all.length - 1)
    expect(visibleText(cards[0][0])).toContain(all[1].title)
  })

  it('cada item leva ao post do idioma e mostra tipo, assunto e data', () => {
    expect(featureOf(html)).toContain(`href="/pt/journal/${all[0].slug}"`)
    const card = block(gridOf(html), /<li\b[\s\S]*?<\/li>/)
    expect(card).toContain(`href="/pt/journal/${all[1].slug}"`)
    expect(card).toMatch(/<time dateTime="\d{4}-\d{2}-\d{2}">/)
    expect(visibleText(card)).toMatch(/(artigo|vídeo)/)
  })

  it('em cada item, o autor com foto redonda e nome', () => {
    const authors = [...html.matchAll(/<span class="post-author">[\s\S]*?<\/span>/g)]
    expect(authors.length).toBeGreaterThanOrEqual(all.length)
    for (const [author] of authors) {
      expect(author).toMatch(/<img [^>]*class="post-author__photo"/)
      expect(visibleText(author)).toBe('Paulo Campos')
    }
  })

  it('a lista compacta acompanha a grade para o celular', () => {
    expect(listOf(html)).toContain('journal__list--compact')
  })
})

describe('lista', () => {
  const html = render('pt', { ...none, view: 'lista' })

  it('sem destaque nem cartões: uma linha por post, com miniatura, resumo e autor', () => {
    expect(featureOf(html)).toBe('')
    expect(gridOf(html)).toBe('')
    const rows = [...listOf(html).matchAll(/<li\b[\s\S]*?<\/li>/g)]
    expect(rows).toHaveLength(all.length)
    expect(rows[0][0]).toContain('post-row__thumb')
    expect(visibleText(rows[0][0])).toContain(all[0].summary)
    expect(rows[0][0]).toContain('class="post-author"')
  })

  it('o seletor de vista marca a lista', () => {
    expect(has(html, 'button', 'name="vista"', 'value="lista"', 'aria-pressed="true"')).toBe(true)
  })
})

describe('estado vazio', () => {
  it('busca sem resultado: título com a palavra, texto e Limpar filtros', () => {
    const html = render('pt', { ...none, q: 'kubernetes' })
    const empty = block(html, /<section class="journal-empty"[\s\S]*?<\/section>/)
    expect(visibleText(empty).replace(/&quot;/g, '"')).toContain('Nenhum post para "kubernetes"')
    expect(visibleText(empty)).toContain('Tente outra palavra ou limpe os filtros.')
    expect(empty).toMatch(/<a [^>]*href="\/pt\/journal"[^>]*>Limpar filtros<\/a>/)
  })

  it('mostra os posts mais recentes abaixo', () => {
    const html = render('pt', { ...none, q: 'kubernetes' })
    expect(visibleText(html)).toContain('Posts mais recentes')
    expect(visibleText(html)).toContain(all[0].title)
    const recent = block(html, /<section class="journal-recent"[\s\S]*?<\/section>/)
    expect(recent.match(/<h3 class="post-row__title">/g)).toHaveLength(3)
    expect(recent.match(/<h2[\s>]/g)).toHaveLength(1)
  })

  it('filtro sem busca usa o título dos filtros e mantém a vista no Limpar', () => {
    const html = render('en', { ...none, view: 'lista', subject: 'backend', type: 'video' })
    expect(visibleText(html)).toContain('No posts with these filters')
    expect(html).toMatch(/<a [^>]*href="\/en\/journal\?vista=lista"[^>]*>Clear filters<\/a>/)
  })
})

describe('ids', () => {
  it.each([
    ['grade', none],
    ['lista', { ...none, view: 'lista' } as JournalQuery],
    ['vazio', { ...none, q: 'zzz' } as JournalQuery],
  ])('em %s, todo id é único e toda referência aponta para um id', (_, query) => {
    for (const locale of ['pt', 'en'] as const) {
      const html = render(locale, query)
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)
      expect(new Set(ids).size, ids.join(' ')).toBe(ids.length)
      const refs = [...html.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)].flatMap(
        ([, value]) => value.split(/\s+/),
      )
      for (const ref of refs) expect(ids, ref).toContain(ref)
    }
  })
})

describe('em inglês', () => {
  it('traduz rótulos e datas', () => {
    const text = visibleText(render('en').replace(/></g, '> <'))
    for (const label of [
      'All',
      'Articles',
      'Videos',
      'Subject',
      'Latest',
      'Newsletter · coming soon',
    ])
      expect(text).toContain(label)
    expect(text).toMatch(/\d{2} [A-Z][a-z]{2} \d{4}/)
  })
})

describe('rota', () => {
  it('a página é de servidor, lê a consulta da URL e os posts do idioma', () => {
    const path = 'src/app/[locale]/journal/page.tsx'
    expect(existsSync(path)).toBe(true)
    const page = readFileSync(path, 'utf8')
    expect(page).not.toContain("'use client'")
    expect(page).toContain("localizedMetadata(params, '/journal', { key: 'journal' })")
    expect(page).toContain('parseJournalQuery(await searchParams)')
    expect(page).toContain('getPosts(')
  })

  it('sem loading.tsx: o streaming esconderia a lista de quem navega sem JavaScript', () => {
    expect(existsSync('src/app/[locale]/journal/loading.tsx')).toBe(false)
    expect(existsSync('src/app/[locale]/journal/[slug]/loading.tsx')).toBe(false)
  })
})
