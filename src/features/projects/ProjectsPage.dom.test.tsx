import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { getProjects } from '@/lib/content/projects'
import { type ProjectsQuery, parseProjectsQuery } from '@/lib/projectsQuery/projectsQuery'
import { en, pt } from '@/messages'
import ProjectsPage from './ProjectsPage'

const grid: ProjectsQuery = { view: 'grade', theme: null }
const list: ProjectsQuery = { view: 'lista', theme: null }

const render = (locale: 'en' | 'pt', query: ProjectsQuery = grid) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ProjectsPage query={query} />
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
    for (const query of [grid, list, { view: 'grade', theme: 'infra' } as ProjectsQuery]) {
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
  it('é um grupo nomeado com Todos, Backend, IoT e Infra, e o rótulo "Filtrar" é só visual', () => {
    const { container } = render('pt')
    const group = screen.getByRole('group', { name: 'Filtrar por tema' })
    expect(
      within(group)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Todos', 'Backend', 'IoT', 'Infra'])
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
    for (const name of ['Backend', 'IoT', 'Infra'])
      expect(screen.getByRole('button', { name, pressed: false })).toBeTruthy()
    expect(document.querySelectorAll('[data-projects-list="compact"] > li')).toHaveLength(
      all.length,
    )
  })

  it('com tema, só o chip dele fica ligado, a lista filtra e o contador acompanha', () => {
    render('pt', { view: 'lista', theme: 'infra' })
    expect(screen.getByRole('button', { name: 'Infra', pressed: true })).toBeTruthy()
    for (const name of ['Todos', 'Backend', 'IoT'])
      expect(screen.getByRole('button', { name, pressed: false })).toBeTruthy()
    expect(linkHrefs(listNamed('Lista de projetos'))).toEqual([
      '/pt/projetos/infra-como-codigo',
      '/pt/projetos/pipelines-de-entrega',
    ])
    expect(screen.getByText('2 projetos')).toBeTruthy()
  })

  it.each([
    ['Backend', grid, { view: 'grade', theme: 'backend' }],
    ['Infra', list, { view: 'lista', theme: 'infra' }],
    ['Todos', { view: 'lista', theme: 'iot' } as ProjectsQuery, { view: 'lista', theme: null }],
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
      { view: 'grade', theme: 'iot' } as ProjectsQuery,
      { view: 'lista', theme: 'iot' },
    ],
    [
      'Ver em grade',
      { view: 'lista', theme: 'iot' } as ProjectsQuery,
      { view: 'grade', theme: 'iot' },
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
    expect(
      within(card).getByRole('heading', { level: 2, name: 'Plataforma de serviços' }),
    ).toBeTruthy()
    expect(card.getAttribute('aria-labelledby')).toBe(
      within(card).getByRole('heading', { level: 2 }).id,
    )
    expect(container.querySelectorAll('article')).toHaveLength(1)
  })

  it('traz destaque e ano, contexto, decisão, resultado, etiquetas e a chamada', () => {
    render('pt')
    const card = featuredCard()
    const [project] = all
    for (const text of [
      project.title,
      project.highlight.context,
      project.highlight.decision,
      project.highlight.result,
    ])
      expect(card.textContent).toContain(text)
    expect(card.textContent).toContain('Destaque')
    for (const tag of project.tags) expect(within(card).getByText(tag)).toBeTruthy()
    const cta = within(card).getByRole('link', { name: /^Ler estudo de caso/, hidden: true })
    expect(cta.getAttribute('href')).toBe('/pt/projetos/plataforma-de-servicos')
    expect(cta.getAttribute('aria-describedby')).toBe(
      within(card).getByRole('heading', { level: 2 }).id,
    )
  })

  it('a figura tem texto alternativo e legenda, e o desenho animado é decorativo e só no destaque', () => {
    const { container } = render('pt')
    const card = featuredCard()
    expect(
      within(card).getByRole('img', { name: 'Diagrama de arquitetura do caso', hidden: true }),
    ).toBeTruthy()
    expect(within(card).getByText('Figura 1 · visão geral')).toBeTruthy()
    const wires = container.querySelectorAll('svg[data-wireframe]')
    expect(wires).toHaveLength(1)
    expect(wires[0].closest('[aria-hidden="true"]')).toBeTruthy()
    expect(card.contains(wires[0])).toBe(true)
    expect(wires[0].closest('[data-wireframe-card]')).toBe(card)
  })

  it('os outros projetos são cartões com link para o caso, sem nome próprio duplicado', () => {
    const { container } = render('pt')
    const cards = container.querySelector('[data-projects-grid]') as HTMLElement
    expect(linkHrefs(cards)).toEqual([
      '/pt/projetos/rede-de-maquinas',
      '/pt/projetos/pagamentos-e-cobranca',
      '/pt/projetos/infra-como-codigo',
      '/pt/projetos/pipelines-de-entrega',
      'https://github.com/paulocod',
    ])
    for (const link of within(cards).getAllByRole('link', { hidden: true })) {
      expect(link.hasAttribute('aria-label')).toBe(false)
      expect(link.hasAttribute('aria-labelledby')).toBe(false)
      expect(link.hasAttribute('aria-describedby')).toBe(false)
      expect(link.getAttribute('data-cursor')).toBe('view')
    }
    const first = within(cards).getAllByRole('link', { hidden: true })[0]
    expect(first.textContent).toContain('Rede de máquinas conectadas')
    expect(first.textContent).toContain(
      'Identidade, sincronização e atualização de dispositivos em campo.',
    )
  })

  it('o open source abre em nova aba e avisa', () => {
    const { container } = render('pt')
    const cards = container.querySelector('[data-projects-grid]') as HTMLElement
    const open = within(cards).getByRole('link', { name: /Open source/, hidden: true })
    expect(open.getAttribute('href')).toBe('https://github.com/paulocod')
    expect(open.getAttribute('target')).toBe('_blank')
    expect(open.getAttribute('rel')).toBe('noopener noreferrer')
    expect(open.textContent).toContain('(abre em nova aba)')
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
    expect(linkHrefs(compact)).toHaveLength(all.length)
    expect(compact.querySelector('article')).toBeNull()
  })

  it('com tema sem caso marcado, o destaque é o primeiro caso do tema, sem figura vazia', () => {
    render('pt', { view: 'grade', theme: 'infra' })
    const card = featuredCard()
    expect(card.getAttribute('aria-labelledby')).toBe('project-infra-como-codigo-title')
    expect(card.querySelector('figure')).toBeNull()
    expect(within(card).queryByRole('img', { hidden: true })).toBeNull()
    const caption = within(card).getByText('diagrama do caso em destaque')
    expect(isInaccessible(caption)).toBe(true)
  })

  it('em inglês a moldura sem visual avisa em inglês', () => {
    render('en', { view: 'grade', theme: 'infra' })
    expect(featuredCard().textContent).toContain('featured case diagram')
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

  it('cada linha leva ano, título em h2, etiquetas e tipo, e o nome vem do conteúdo do link', () => {
    render('pt', list)
    const rows = within(listNamed('Lista de projetos')).getAllByRole('link', { hidden: true })
    expect(rows).toHaveLength(all.length)
    expect(rows[0].getAttribute('href')).toBe('/pt/projetos/plataforma-de-servicos')
    expect(rows[0].textContent).toContain('Plataforma de serviços')
    expect(rows[0].textContent).toContain('TypeScript · Eventos · Postgres')
    expect(within(rows[0]).getByRole('heading', { level: 2, hidden: true })).toBeTruthy()
    for (const row of rows) {
      expect(row.hasAttribute('aria-label')).toBe(false)
      expect(row.hasAttribute('aria-labelledby')).toBe(false)
      expect(row.hasAttribute('aria-describedby')).toBe(false)
    }
  })

  it('o open source abre em nova aba e avisa', () => {
    render('pt', list)
    const open = within(listNamed('Lista de projetos')).getByRole('link', {
      name: /Open source/,
      hidden: true,
    })
    expect(open.getAttribute('target')).toBe('_blank')
    expect(open.getAttribute('rel')).toBe('noopener noreferrer')
    expect(open.textContent).toContain('(abre em nova aba)')
  })
})

describe('contador', () => {
  it('mostra quantos projetos a lista tem, no singular e no plural', () => {
    const { unmount } = render('pt')
    expect(screen.getByText(`${all.length} projetos`)).toBeTruthy()
    unmount()
    render('en', { view: 'grade', theme: 'iot' })
    expect(screen.getByText('1 project')).toBeTruthy()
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
    expect(container.textContent).toContain('Read case study →')
    expect(container.textContent).toContain('Have a similar problem?')
    expect(container.textContent).toContain('Services platform')
    expect(
      within(screen.getByRole('group', { name: /Filter/ }))
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['All', 'Backend', 'IoT', 'Infra'])
    for (const link of screen.getAllByRole('link', { hidden: true })) {
      const href = link.getAttribute('href') ?? ''
      if (!href.startsWith('https://')) expect(href).toMatch(/^\/en\//)
    }
  })
})
