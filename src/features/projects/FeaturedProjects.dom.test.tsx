import { render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { getFeaturedProjects, getProjects, type Project } from '@/lib/content/projects'
import { en, pt } from '@/messages'
import FeaturedProjects from './FeaturedProjects'

const render = (
  locale: 'en' | 'pt',
  projects?: readonly Project[],
  stats?: Record<string, { stars: number; forks: number }>,
) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <FeaturedProjects projects={projects} stats={stats} />
    </NextIntlClientProvider>,
  )

const featured = getFeaturedProjects('pt')
const [main, ...rest] = featured

const hrefs = (links: HTMLElement[]) => links.map((link) => link.getAttribute('href'))

describe('projetos em destaque', () => {
  it('é uma seção nomeada pelo h2, com a etiqueta da página de projetos', () => {
    const { container } = render('pt')
    const section = screen.getByRole('region', { name: 'Projeto em destaque' })
    expect(within(section).getByRole('heading', { level: 2 }).textContent).toBe(
      'Projeto em destaque',
    )
    expect(container.textContent).toContain('Projetos · 作品')
    expect(container.querySelector('span[lang="ja"]')?.textContent).toBe('作品')
  })

  it('o destaque é um artigo nomeado pelo título, com ano, resumo e etiquetas', () => {
    render('pt')
    const card = screen.getByRole('article')
    expect(card.getAttribute('aria-labelledby')).toBe(
      within(card).getByRole('heading', { level: 3 }).id,
    )
    expect(within(card).getByRole('heading', { level: 3 }).textContent).toBe(main.title)
    expect(card.textContent).toContain(String(main.year))
    expect(card.textContent).toContain(main.summary)
    expect(card.textContent).not.toContain('Caso')
    for (const tag of main.tags) expect(within(card).getByText(tag)).toBeTruthy()
  })

  it('o destaque tem os botões de repositório e site do projeto, sem link para o caso', () => {
    render('pt')
    const card = screen.getByRole('article')
    const links = within(card).getAllByRole('link')
    expect(hrefs(links)).toEqual([main.repository, main.url].filter(Boolean))
    const titleId = within(card).getByRole('heading', { level: 3 }).id
    for (const link of links) expect(link.getAttribute('aria-describedby')).toBe(titleId)
  })

  it('mais dois em lista, com ano, título, etiquetas e os botões de cada um, sem link para o caso', () => {
    render('pt')
    const section = screen.getByRole('region', { name: 'Projeto em destaque' })
    const rows = within(section).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    rows.forEach((row, index) => {
      const project = rest[index]
      expect(row.textContent).toContain(String(project.year))
      expect(row.textContent).toContain(project.title)
      expect(row.textContent).toContain(project.tags.join(' · '))
      expect(hrefs(within(row).queryAllByRole('link'))).toEqual(
        [project.repository, project.url].filter(Boolean),
      )
    })
  })

  it('"Ver todos" leva à lista de projetos, no cabeçalho e no fim', () => {
    render('pt')
    const section = screen.getByRole('region', { name: 'Projeto em destaque' })
    const links = within(section)
      .getAllByRole('link', { hidden: true })
      .filter((link) => link.getAttribute('href') === '/pt/projetos')
    expect(links).toHaveLength(2)
    expect(links.map((link) => link.textContent?.replace(' →', '')).sort()).toEqual(
      [pt.Home.Featured.All, pt.Home.Featured.More].sort(),
    )
  })

  it('em inglês os textos vêm do modelo em inglês e as rotas ficam em /en', () => {
    const { container } = render('en')
    const [first] = getFeaturedProjects('en')
    expect(container.textContent).toContain('Featured project')
    expect(container.textContent).toContain(first.summary)
    for (const link of screen.getAllByRole('link')) {
      const href = link.getAttribute('href') ?? ''
      if (!href.startsWith('https://')) expect(href).toMatch(/^\/en\/projetos/)
    }
  })
})

describe('fonte dos dados', () => {
  it('qualquer projeto marcado como destaque pode ser o principal, sem depender de tipo', () => {
    const open = getProjects('pt').find((project) => project.slug === 'devmenthors')
    if (!open) throw new Error('falta o projeto devmenthors nos dados')
    render('pt', [{ ...open, featured: true }, ...featured])
    expect(screen.getByRole('article').textContent).toContain(open.title)
  })

  it('sem nenhum projeto em destaque a seção não monta o cartão nem a lista, só o link para a lista', () => {
    render('pt', [])
    expect(screen.queryByRole('article')).toBeNull()
    const hrefsLeft = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefsLeft).toContain('/pt/projetos')
    expect(hrefsLeft.every((href) => href === '/pt/projetos')).toBe(true)
  })
})

describe('métricas do GitHub', () => {
  it('o destaque mostra estrelas e forks do repositório dele, e a lista não', () => {
    const repository = main.repository ?? ''
    render('pt', undefined, { [repository]: { stars: 42, forks: 7 } })
    const card = screen.getByRole('article')
    expect(within(card).getByText('42 estrelas')).toBeTruthy()
    expect(within(card).getByText('7 forks')).toBeTruthy()
    const section = screen.getByRole('region', { name: 'Projeto em destaque' })
    expect(within(section).getAllByText('42 estrelas')).toHaveLength(1)
  })

  it('sem números, o destaque não mostra estrelas nem forks', () => {
    const { container } = render('pt')
    expect(container.textContent).not.toMatch(/estrela|fork/i)
  })
})

describe('moldura de imagem', () => {
  it('o destaque principal mostra a moldura quando não há imagem', () => {
    render('pt', [{ ...main, image: undefined }])
    const card = screen.getByRole('article')
    expect(card.querySelector('[data-media-placeholder]')?.textContent).toBe(
      pt.Projects.Themes[main.theme],
    )
  })
})
