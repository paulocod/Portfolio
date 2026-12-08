import { render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { type JournalQuery, parseJournalQuery } from '@/features/journal/lib/journalQuery'
import { pageCount } from '@/features/journal/lib/pagination'
import { getPosts } from '@/features/journal/lib/posts'
import { en, pt } from '@/messages'
import JournalPage from './JournalPage'

const none: JournalQuery = { view: 'grade', type: null, subject: null, q: '' }

const render = (locale: 'en' | 'pt', query: JournalQuery = none) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <JournalPage query={query} posts={getPosts(locale)} />
    </NextIntlClientProvider>,
  )

const all = getPosts('pt')

const linksTo = (locale: 'en' | 'pt', slug: string) =>
  screen
    .queryAllByRole('link', { hidden: true })
    .filter((link) => link.getAttribute('href') === `/${locale}/journal/${slug}`)

const submittedQuery = async (query: JournalQuery, action: () => Promise<void>) => {
  render('pt', query)
  const form = screen.getByRole('form', { name: 'Buscar e filtrar posts' }) as HTMLFormElement
  let sent: JournalQuery | null = null
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const submitter = (event as SubmitEvent).submitter as HTMLButtonElement
    const data = new FormData(form, submitter)
    const params: Record<string, string[]> = {}
    for (const key of ['tipo', 'assunto', 'vista', 'q']) params[key] = data.getAll(key).map(String)
    sent = parseJournalQuery(params)
  })
  await action()
  return sent as JournalQuery | null
}

describe('cabeçalho no DOM', () => {
  it('um h1 só, "Conteúdo" em português e "Journal" em inglês', () => {
    const { unmount } = render('pt')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Conteúdo')
    unmount()
    render('en')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Journal')
  })

  it('a etiqueta traz o japonês marcado com o idioma', () => {
    render('pt')
    const japanese = screen.getByText('記事')
    expect(japanese.getAttribute('lang')).toBe('ja')
    expect(japanese.parentElement?.textContent).toContain('Conteúdo ·')
  })

  it('RSS do idioma como link e newsletter só como "em breve", sem link', () => {
    render('pt')
    expect(screen.getByRole('link', { name: 'RSS' }).getAttribute('href')).toBe(
      '/pt/journal/feed.xml',
    )
    expect(screen.getByText('Newsletter · em breve')).toBeTruthy()
    expect(screen.queryByRole('link', { name: /Newsletter/ })).toBeNull()
  })

  it('em inglês, o RSS aponta para o feed em inglês', () => {
    render('en')
    expect(screen.getByRole('link', { name: 'RSS' }).getAttribute('href')).toBe(
      '/en/journal/feed.xml',
    )
  })
})

describe('evento do Umami no cabeçalho', () => {
  it('o RSS conta como rss-subscribe, vindo da lista', () => {
    render('pt')
    const link = screen.getByRole('link', { name: pt.Journal.Rss })
    expect(link.getAttribute('data-umami-event')).toBe('rss-subscribe')
    expect(link.getAttribute('data-umami-event-onde')).toBe('lista')
  })
})

describe('filtros sem JavaScript no DOM', () => {
  it('um formulário GET para a própria rota, com busca e vista', () => {
    render('pt')
    const form = screen.getByRole('form', { name: 'Buscar e filtrar posts' })
    expect(form.getAttribute('method')).toBe('get')
    expect(form.getAttribute('action')).toBe('/pt/journal#journal-filtros')
    expect(within(form).getByRole('searchbox', { name: 'Buscar nos posts' })).toHaveProperty(
      'name',
      'q',
    )
    expect(within(form).getByRole('button', { name: 'Ver em lista' })).toHaveProperty(
      'value',
      'lista',
    )
  })

  it('o primeiro botão de envio é o de buscar, para o Enter na busca não trocar filtro', () => {
    render('pt')
    const first = screen.getByRole('form').querySelector('button') as HTMLButtonElement
    expect(first.textContent).toBe('Buscar')
    expect(first.hasAttribute('name')).toBe(false)
  })

  it('tipo com Tudo, Artigos e Vídeos; assunto com Todos e os assuntos do arquivo de dados; sem Lab', () => {
    render('pt')
    const type = screen.getByRole('group', { name: 'Tipo' })
    for (const label of ['Tudo', 'Artigos', 'Vídeos'])
      expect(within(type).getByRole('button', { name: label })).toBeTruthy()
    const subject = screen.getByRole('group', { name: 'Assunto' })
    for (const label of ['Todos', 'Arquitetura', 'Infra', 'Backend'])
      expect(within(subject).getByRole('button', { name: label })).toBeTruthy()
    expect(screen.queryByText(/\bLab\b/)).toBeNull()
  })

  it('o estado atual vem marcado', () => {
    render('pt', { view: 'lista', type: 'video', subject: 'infra', q: 'fila' })
    expect(screen.getByRole('button', { name: 'Vídeos', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Infra', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ver em lista', pressed: true })).toBeTruthy()
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('fila')
    for (const name of ['Tudo', 'Artigos', 'Todos', 'Arquitetura', 'Backend', 'Ver em grade'])
      expect(screen.getByRole('button', { name, pressed: false })).toBeTruthy()
  })

  it('trocar o assunto mantém tipo, vista e busca no próximo envio', async () => {
    const sent = await submittedQuery(
      { view: 'lista', type: 'video', subject: 'infra', q: 'fila' },
      () => userEvent.click(screen.getByRole('button', { name: 'Arquitetura' })),
    )
    expect(sent).toEqual({ view: 'lista', type: 'video', subject: 'arquitetura', q: 'fila' })
  })

  it('Tudo e Todos limpam o grupo e mantêm o resto', async () => {
    const state: JournalQuery = { view: 'lista', type: 'video', subject: 'infra', q: 'fila' }
    const type = await submittedQuery(state, () =>
      userEvent.click(screen.getByRole('button', { name: 'Tudo' })),
    )
    expect(type).toEqual({ ...state, type: null })
  })

  it('Todos limpa só o assunto', async () => {
    const state: JournalQuery = { view: 'grade', type: 'artigo', subject: 'infra', q: '' }
    const sent = await submittedQuery(state, () =>
      userEvent.click(screen.getByRole('button', { name: 'Todos' })),
    )
    expect(sent).toEqual({ ...state, subject: null })
  })

  it('digitar e buscar troca só o texto da busca', async () => {
    const state: JournalQuery = { view: 'grade', type: 'artigo', subject: 'infra', q: '' }
    const sent = await submittedQuery(state, async () => {
      await userEvent.type(screen.getByRole('searchbox'), 'kafka')
      await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    })
    expect(sent).toEqual({ ...state, q: 'kafka' })
  })

  it('o botão de vista lista envia a vista lista', async () => {
    const sent = await submittedQuery(none, () =>
      userEvent.click(screen.getByRole('button', { name: 'Ver em lista' })),
    )
    expect(sent).toEqual({ ...none, view: 'lista' })
  })
})

describe('grade no DOM', () => {
  it('o mais recente em destaque, com tipo, tempo e resumo', () => {
    render('pt')
    const feature = screen.getByRole('article')
    expect(within(feature).getByRole('heading', { level: 2 }).textContent).toBe(all[0].title)
    expect(feature.textContent).toContain('Mais recente')
    expect(feature.textContent).toContain(`${all[0].readingMinutes} min`)
    expect(feature.textContent).toContain(all[0].summary)
  })

  it('cada post aparece na grade e na lista compacta, levando ao post do idioma', () => {
    render('pt')
    for (const post of all) expect(linksTo('pt', post.slug)).toHaveLength(2)
  })

  it('cada item mostra data, tipo e o autor com foto e nome', () => {
    render('pt')
    const [link] = linksTo('pt', all[1].slug)
    expect(link.querySelector('time')?.getAttribute('datetime')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(link.textContent).toMatch(/(artigo|vídeo)/)
    expect(link.textContent).toContain('Paulo Campos')
    expect(link.querySelector('img')).not.toBeNull()
  })
})

describe('lista no DOM', () => {
  it('sem destaque: uma linha por post, com resumo e autor', () => {
    render('pt', { ...none, view: 'lista' })
    expect(screen.queryByRole('article')).toBeNull()
    for (const post of all) {
      const links = linksTo('pt', post.slug)
      expect(links).toHaveLength(1)
      expect(links[0].textContent).toContain(post.summary)
      expect(links[0].textContent).toContain('Paulo Campos')
    }
  })

  it('o seletor de vista marca a lista', () => {
    render('pt', { ...none, view: 'lista' })
    expect(screen.getByRole('button', { name: 'Ver em lista', pressed: true })).toBeTruthy()
  })
})

describe('estado vazio no DOM', () => {
  it('busca sem resultado: título com a palavra, texto e Limpar filtros', () => {
    render('pt', { ...none, q: 'xyzzyx' })
    expect(screen.getByRole('heading', { name: 'Nenhum post para "xyzzyx"' })).toBeTruthy()
    expect(screen.getByText(/Tente outra palavra ou limpe os filtros/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Limpar filtros' }).getAttribute('href')).toBe(
      '/pt/journal',
    )
  })

  it('mostra os 3 posts mais recentes abaixo', () => {
    render('pt', { ...none, q: 'xyzzyx' })
    expect(screen.getByRole('heading', { level: 2, name: 'Posts mais recentes' })).toBeTruthy()
    const titles = screen
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)
    expect(titles).toEqual(all.slice(0, 3).map((post) => post.title))
  })

  it('filtro sem busca usa o título dos filtros e mantém a vista no Limpar', () => {
    render('en', { ...none, view: 'lista', subject: 'backend', type: 'video' })
    expect(screen.getByRole('heading', { name: 'No posts with these filters' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Clear filters' }).getAttribute('href')).toBe(
      '/en/journal?vista=lista',
    )
  })
})

describe('integridade da página no DOM', () => {
  it.each([
    ['grade', none],
    ['lista', { ...none, view: 'lista' } as JournalQuery],
    ['vazio', { ...none, q: 'zzz' } as JournalQuery],
  ])('em %s, todo id é único e toda referência aponta para um id', (_name, query) => {
    for (const locale of ['pt', 'en'] as const) {
      const { container, unmount } = render(locale, query)
      const ids = [...container.querySelectorAll('[id]')].map((node) => node.id)
      expect(new Set(ids).size, ids.join(' ')).toBe(ids.length)
      for (const node of container.querySelectorAll('[aria-labelledby], [aria-describedby]')) {
        const refs = `${node.getAttribute('aria-labelledby') ?? ''} ${node.getAttribute('aria-describedby') ?? ''}`
        for (const ref of refs.split(/\s+/).filter(Boolean)) expect(ids, ref).toContain(ref)
      }
      unmount()
    }
  })

  it('em inglês, traduz rótulos e datas', () => {
    render('en')
    for (const label of [
      'All',
      'Articles',
      'Videos',
      'Subject',
      'Latest',
      'Newsletter · coming soon',
    ])
      expect(screen.getAllByText(label, { exact: false }).length).toBeGreaterThan(0)
    expect(document.body.textContent).toMatch(/\d{2} [A-Z][a-z]{2} \d{4}/)
  })
})

describe('cursor VER nos posts', () => {
  it.each([
    ['grade', none],
    ['lista', { ...none, view: 'lista' as const }],
  ])('na vista %s, todo link de post mostra o cursor VER', (_, query) => {
    render('pt', query)
    for (const post of all) {
      const links = linksTo('pt', post.slug)
      expect(links.length).toBeGreaterThan(0)
      for (const link of links) expect(link.getAttribute('data-cursor')).toBe('view')
    }
  })
})

describe('paginação no DOM', () => {
  const newestFirst = getPosts('pt')

  const renderPage = (page: number, pageSize: number, query: JournalQuery = none) =>
    mount(
      <NextIntlClientProvider locale="pt" messages={pt}>
        <JournalPage query={query} posts={newestFirst} page={page} pageSize={pageSize} />
      </NextIntlClientProvider>,
    )

  const shown = () =>
    newestFirst.filter((post) => linksTo('pt', post.slug).length > 0).map((post) => post.slug)

  const pagination = () => screen.queryByRole('navigation', { name: pt.Journal.Pagination.Label })

  it('a página 1 mostra só os primeiros posts e o link para a 2', () => {
    renderPage(1, 3)
    expect(shown()).toEqual(newestFirst.slice(0, 3).map((post) => post.slug))
    const next = within(pagination() as HTMLElement).getByRole('link', {
      name: pt.Journal.Pagination.Next,
    })
    expect(next.getAttribute('href')).toBe('/pt/journal/pagina/2')
  })

  it('a página 2 mostra os posts seguintes, sem repetir os da 1', () => {
    renderPage(2, 3)
    expect(shown()).toEqual(newestFirst.slice(3, 6).map((post) => post.slug))
  })

  it('a última página mostra a sobra', () => {
    const last = pageCount(newestFirst.length, 3)
    renderPage(last, 3)
    expect(shown()).toEqual(newestFirst.slice((last - 1) * 3).map((post) => post.slug))
    expect(
      within(pagination() as HTMLElement).queryByRole('link', { name: pt.Journal.Pagination.Next }),
    ).toBeNull()
  })

  it('a contagem continua sendo a do total filtrado, não a da página', () => {
    renderPage(1, 3)
    expect(screen.getByText(`${newestFirst.length} posts`)).toBeTruthy()
  })

  it('com todos os posts numa página só, não há navegação', () => {
    renderPage(1, newestFirst.length)
    expect(pagination()).toBeNull()
    expect(shown()).toHaveLength(newestFirst.length)
  })

  it('o tamanho padrão é 20: os posts de hoje cabem numa página', () => {
    mount(
      <NextIntlClientProvider locale="pt" messages={pt}>
        <JournalPage query={none} posts={newestFirst} />
      </NextIntlClientProvider>,
    )
    expect(shown()).toHaveLength(newestFirst.length)
    expect(pagination()).toBeNull()
  })

  it('a paginação vale para o resultado filtrado e leva o filtro nos links', () => {
    const query: JournalQuery = { ...none, type: 'artigo' }
    const articles = newestFirst.filter((post) => post.type === 'article')
    renderPage(1, 2, query)
    expect(shown()).toEqual(articles.slice(0, 2).map((post) => post.slug))
    const next = within(pagination() as HTMLElement).getByRole('link', {
      name: pt.Journal.Pagination.Next,
    })
    expect(next.getAttribute('href')).toBe('/pt/journal/pagina/2?tipo=artigo')
  })

  it('o formulário de filtro continua enviando para o /journal, que volta à página 1', () => {
    renderPage(2, 3)
    const form = screen.getByRole('form', { name: 'Buscar e filtrar posts' }) as HTMLFormElement
    expect(form.getAttribute('action')).toBe('/pt/journal#journal-filtros')
  })
})
