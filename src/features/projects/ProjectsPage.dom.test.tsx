import { render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { getProjects } from '@/lib/content/projects'
import { type ProjectsQuery, parseProjectsQuery } from '@/lib/content/projectsQuery'
import { en, pt } from '@/messages'
import ProjectsPage from './ProjectsPage'

const grid: ProjectsQuery = { view: 'grade', theme: null }
const list: ProjectsQuery = { view: 'lista', theme: null }

const render = (
  locale: 'en' | 'pt',
  query: ProjectsQuery = grid,
  stats?: Record<string, { stars: number; forks: number }>,
) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ProjectsPage query={query} stats={stats} />
    </NextIntlClientProvider>,
  )

const all = getProjects('pt')

const forms = () => [...document.querySelectorAll('form')] as HTMLFormElement[]

const submittedQuery = async (query: ProjectsQuery, click: string | RegExp) => {
  render('pt', query)
  let sent: ProjectsQuery | null = null
  for (const form of forms()) {
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      const data = new FormData(form, (event as SubmitEvent).submitter as HTMLButtonElement)
      const params: Record<string, string | undefined> = {}
      for (const key of ['tema', 'vista']) params[key] = data.get(key)?.toString()
      sent = parseProjectsQuery(params)
    })
  }
  await userEvent.click(screen.getByRole('button', { name: click }))
  return sent as ProjectsQuery | null
}

const linkHrefs = (scope: HTMLElement) =>
  within(scope)
    .getAllByRole('link', { hidden: true })
    .map((link) => link.getAttribute('href'))

const listNamed = (name: string) => screen.getByRole('list', { name, hidden: true })

const featuredCard = () => screen.getByRole('article', { hidden: true })

describe('cabeçalho', () => {
  it('tem um h1 só, "Projetos", e a etiqueta com o japonês marcado', () => {
    const { container } = render('pt')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Projetos')
    expect(container.textContent).toContain('Projetos · 作品')
    expect(container.querySelector('span[lang="ja"]')?.textContent).toBe('作品')
  })

  it('não declara landmarks próprios, que vêm do layout', () => {
    render('pt')
    for (const role of ['main', 'banner', 'contentinfo', 'navigation'] as const) {
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
    }
  })

  it('todo id é único e todo aria-labelledby e aria-describedby aponta para um id existente', () => {
    for (const query of [grid, list, { view: 'grade', theme: 'mobile' } as ProjectsQuery]) {
      for (const locale of ['pt', 'en'] as const) {
        const { container, unmount } = render(locale, query)
        const ids = [...container.querySelectorAll('[id]')].map((node) => node.id)
        expect(new Set(ids).size).toBe(ids.length)
        const references = [...container.querySelectorAll('[aria-labelledby],[aria-describedby]')]
          .flatMap((node) => [
            ...(node.getAttribute('aria-labelledby') ?? '').split(/\s+/),
            ...(node.getAttribute('aria-describedby') ?? '').split(/\s+/),
          ])
          .filter(Boolean)
        expect(references.length).toBeGreaterThan(0)
        for (const reference of references) expect(ids).toContain(reference)
        unmount()
      }
    }
  })
})

describe('filtro por tema', () => {
  it('é um grupo nomeado com Todos e um chip por tema, e o rótulo "Filtrar" é só visual', () => {
    const { container } = render('pt')
    const group = screen.getByRole('group', { name: 'Filtrar por tema' })
    expect(
      within(group)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Todos', 'Backend', 'Mobile', 'Open source', 'Comunidade'])
    const label = [...container.querySelectorAll('[aria-hidden="true"]')].find(
      (node) => node.textContent === 'Filtrar',
    )
    expect(label).toBeTruthy()
  })

  it('os dois formulários são GET para a própria página e voltam à faixa de filtros', () => {
    for (const locale of ['pt', 'en'] as const) {
      const { unmount } = render(locale)
      expect(forms()).toHaveLength(2)
      for (const form of forms()) {
        expect(form.method).toBe('get')
        expect(form.getAttribute('action')).toBe(`/${locale}/projetos#projetos-filtros`)
      }
      expect(document.getElementById('projetos-filtros')).toBeTruthy()
      unmount()
    }
  })

  it('sem tema, o Todos fica ligado e todos os projetos aparecem', () => {
    render('pt')
    expect(screen.getByRole('button', { name: 'Todos', pressed: true })).toBeTruthy()
    for (const name of ['Backend', 'Mobile', 'Open source', 'Comunidade'])
      expect(screen.getByRole('button', { name, pressed: false })).toBeTruthy()
    expect(document.querySelectorAll('[data-projects-list="compact"] > li')).toHaveLength(
      all.length,
    )
  })

  it('com tema, só o chip dele fica ligado, a lista filtra e o contador acompanha', () => {
    render('pt', { view: 'lista', theme: 'mobile' })
    expect(screen.getByRole('button', { name: 'Mobile', pressed: true })).toBeTruthy()
    for (const name of ['Todos', 'Backend', 'Open source'])
      expect(screen.getByRole('button', { name, pressed: false })).toBeTruthy()
    expect(
      within(listNamed('Lista de projetos'))
        .getAllByRole('heading', { level: 2, hidden: true })
        .map((heading) => heading.textContent),
    ).toEqual(all.filter((project) => project.theme === 'mobile').map((project) => project.title))
    expect(screen.getByText('2 projetos')).toBeTruthy()
  })

  it.each([
    ['Backend', grid, { view: 'grade', theme: 'backend' }],
    ['Mobile', list, { view: 'lista', theme: 'mobile' }],
    ['Todos', { view: 'lista', theme: 'mobile' } as ProjectsQuery, { view: 'lista', theme: null }],
  ])('clicar em %s envia o tema e não perde a vista', async (name, from, expected) => {
    expect(await submittedQuery(from, name)).toEqual(expected)
  })
})

describe('vista', () => {
  it('é um grupo "Vista" com um botão por vista, e o ligado acompanha a URL', () => {
    render('pt')
    expect(screen.getByRole('group', { name: 'Vista' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ver em grade', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ver em lista', pressed: false })).toBeTruthy()
  })

  it('na lista, o botão da lista fica ligado', () => {
    render('pt', list)
    expect(screen.getByRole('button', { name: 'Ver em grade', pressed: false })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ver em lista', pressed: true })).toBeTruthy()
  })

  it.each([
    [
      'Ver em lista',
      { view: 'grade', theme: 'mobile' } as ProjectsQuery,
      { view: 'lista', theme: 'mobile' },
    ],
    [
      'Ver em grade',
      { view: 'lista', theme: 'mobile' } as ProjectsQuery,
      { view: 'grade', theme: 'mobile' },
    ],
    ['Ver em lista', grid, { view: 'lista', theme: null }],
  ])('clicar em "%s" envia a vista e não perde o tema', async (name, from, expected) => {
    expect(await submittedQuery(from, name)).toEqual(expected)
  })
})

describe('vista em grade', () => {
  it('o destaque é um artigo nomeado pelo título em h2, e é um só', () => {
    const { container } = render('pt')
    const card = featuredCard()
    expect(within(card).getByRole('heading', { level: 2, name: 'Duck Tools' })).toBeTruthy()
    expect(card.getAttribute('aria-labelledby')).toBe(
      within(card).getByRole('heading', { level: 2 }).id,
    )
    expect(container.querySelectorAll('article')).toHaveLength(1)
  })

  it('traz destaque, ano, título, resumo, etiquetas e os botões', () => {
    render('pt')
    const card = featuredCard()
    const [project] = all
    for (const text of [project.title, project.summary]) expect(card.textContent).toContain(text)
    expect(card.textContent).not.toContain('Caso')
    expect(card.textContent).toContain('Destaque')
    for (const tag of project.tags) expect(within(card).getByText(tag)).toBeTruthy()
    const titleId = within(card).getByRole('heading', { level: 2 }).id
    const links = within(card).getAllByRole('link', { hidden: true })
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      [project.repository, project.url].filter(Boolean),
    )
    for (const link of links) expect(link.getAttribute('aria-describedby')).toBe(titleId)
    expect(card.textContent).not.toContain('Ler estudo de caso')
  })

  it('só os projetos com imagem têm figura', () => {
    const { container } = render('pt')
    expect(container.querySelectorAll('figure')).toHaveLength(
      all.filter((project) => project.image).length,
    )
    expect(featuredCard().textContent).not.toContain('Figura')
  })

  it('os outros projetos são cartões com os botões de repositório e site, sem link para o detalhe', () => {
    const { container } = render('pt')
    const cards = container.querySelector('[data-projects-grid]') as HTMLElement
    const expected = all
      .slice(1)
      .flatMap((project) => [project.repository, project.url])
      .filter(Boolean)
    expect(linkHrefs(cards)).toEqual(expected)
    for (const link of within(cards).getAllByRole('link', { hidden: true })) {
      expect(link.getAttribute('href')).not.toContain('/projetos/')
      expect(link.getAttribute('data-cursor')).toBe('view')
      const title = document.getElementById(link.getAttribute('aria-describedby') ?? '')
      expect(title?.tagName).toBe('H2')
      expect(cards.contains(title)).toBe(true)
    }
    const [first] = within(cards).getAllByRole('heading', { level: 2, hidden: true })
    expect(first.textContent).toBe(all[1].title)
    expect(cards.textContent).toContain(all[1].summary)
  })

  it('os botões dos cartões abrem em nova aba e avisam', () => {
    const { container } = render('pt')
    const cards = container.querySelector('[data-projects-grid]') as HTMLElement
    for (const link of within(cards).getAllByRole('link', { hidden: true })) {
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      expect(link.textContent).toContain('(abre em nova aba)')
    }
  })

  it('cada título é um h2, sem pular nível', () => {
    render('pt')
    expect(screen.queryAllByRole('heading', { level: 3, hidden: true })).toHaveLength(0)
    const titles = screen.getAllByRole('heading', { level: 2, hidden: true })
    expect(titles.length).toBeGreaterThanOrEqual(all.length)
  })

  it('a lista compacta para o celular vem junto, sem destaque, com todos os projetos', () => {
    const { container } = render('pt')
    const compact = container.querySelector('[data-projects-list="compact"]') as HTMLElement
    expect(compact.querySelectorAll(':scope > li')).toHaveLength(all.length)
    expect(compact.querySelector('article')).toBeNull()
  })

  it('com tema sem projeto marcado, o destaque é o primeiro do tema', () => {
    render('pt', { view: 'grade', theme: 'mobile' })
    const card = featuredCard()
    expect(card.getAttribute('aria-labelledby')).toBe('project-app-1doc-title')
    expect(card.querySelector('figure')).toBeTruthy()
  })
})

describe('vista em lista', () => {
  it('é só a lista nomeada, sem destaque, sem cartões, sem desenho e sem imagem', () => {
    const { container } = render('pt', list)
    expect(listNamed('Lista de projetos')).toBeTruthy()
    expect(container.querySelector('article')).toBeNull()
    expect(container.querySelector('[data-projects-grid]')).toBeNull()
    expect(container.querySelector('svg[data-wireframe]')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
  })

  it('cada linha leva ano, título em h2, etiquetas e tipo, e os botões apontam para fora', () => {
    render('pt', list)
    const rows = within(listNamed('Lista de projetos')).getAllByRole('listitem', { hidden: true })
    expect(rows).toHaveLength(all.length)
    expect(rows[0].textContent).toContain('Duck Tools')
    expect(rows[0].textContent).toContain('Python · Ulauncher · Testes')
    expect(within(rows[0]).getByRole('heading', { level: 2, hidden: true })).toBeTruthy()
    const hrefs = rows.flatMap((row) =>
      within(row)
        .queryAllByRole('link', { hidden: true })
        .map((link) => link.getAttribute('href')),
    )
    expect(hrefs).toEqual(
      all.flatMap((project) => [project.repository, project.url]).filter(Boolean),
    )
    for (const href of hrefs) expect(href).not.toContain('/projetos/')
  })

  it('os botões das linhas abrem em nova aba e avisam', () => {
    render('pt', list)
    const links = within(listNamed('Lista de projetos')).getAllByRole('link', { hidden: true })
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      expect(link.textContent).toContain('(abre em nova aba)')
    }
  })
})

describe('contador', () => {
  it('mostra quantos projetos a lista tem, no singular e no plural', () => {
    const { unmount } = render('pt')
    expect(screen.getByText(`${all.length} projetos`)).toBeTruthy()
    unmount()
    render('en', { view: 'grade', theme: 'mobile' })
    expect(screen.getByText('2 projects')).toBeTruthy()
  })
})

describe('bloco final', () => {
  it('pergunta "Tem um problema parecido?" num h2 e leva ao contato por um botão magnético', () => {
    render('pt')
    expect(
      screen.getByRole('heading', { level: 2, name: 'Tem um problema parecido?', hidden: true }),
    ).toBeTruthy()
    const link = screen.getByRole('link', { name: /^Escrever/, hidden: true })
    expect(link.getAttribute('href')).toBe('/pt/contato')
    expect(link.closest('[data-magnetic]')).toBeTruthy()
  })
})

describe('inglês', () => {
  it('traduz e mantém as rotas internas em /en', () => {
    const { container } = render('en')
    expect(container.textContent).toContain('Have a similar problem?')
    expect(container.textContent).toContain('Rentbrella')
    expect(
      within(screen.getByRole('group', { name: /Filter/ }))
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['All', 'Backend', 'Mobile', 'Open source', 'Community'])
    for (const link of screen.getAllByRole('link', { hidden: true })) {
      const href = link.getAttribute('href') ?? ''
      if (!href.startsWith('https://')) expect(href).toMatch(/^\/en\//)
    }
  })
})

describe('métricas do GitHub', () => {
  const repository = all.find((project) => project.repository)?.repository ?? ''
  const stats = { [repository]: { stars: 42, forks: 7 } }

  it('o destaque e os cartões do repositório mostram estrelas e forks', () => {
    const { container } = render('pt', grid, stats)
    const card = featuredCard()
    expect(within(card).getByText('42 estrelas')).toBeTruthy()
    expect(within(card).getByText('7 forks')).toBeTruthy()
    const grade = container.querySelector('[data-projects-grid]') as HTMLElement
    const withRepository = all.slice(1).filter((project) => project.repository === repository)
    expect(within(grade).queryAllByText('42 estrelas')).toHaveLength(withRepository.length)
  })

  it('sem números, nenhum cartão mostra estrelas nem forks', () => {
    const { container } = render('pt')
    expect(container.textContent).not.toMatch(/estrela|fork/i)
  })
})

describe('moldura de imagem', () => {
  it('só os projetos sem imagem mostram a moldura, com o tema do projeto', () => {
    const { container } = render('pt')
    const frames = [...container.querySelectorAll('[data-media-placeholder]')]
    const without = all.filter((project) => !project.image)
    expect(frames.map((frame) => frame.textContent)).toEqual(
      without.map((project) => pt.Projects.Themes[project.theme]),
    )
  })

  it('a vista em lista não tem moldura', () => {
    const { container } = render('pt', { view: 'lista', theme: null })
    expect(container.querySelector('[data-media-placeholder]')).toBeNull()
  })
})
