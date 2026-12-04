import { render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { getFeaturedProjects, getProjects, type Project } from '@/lib/content/projects'
import { en, pt } from '@/messages'
import FeaturedProjects from './FeaturedProjects'

const render = (locale: 'en' | 'pt', projects?: readonly Project[]) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <FeaturedProjects projects={projects} />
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

  it('o destaque é um artigo nomeado pelo título, com ano, contexto, decisão, resultado e etiquetas', () => {
    render('pt')
    const card = screen.getByRole('article')
    expect(card.getAttribute('aria-labelledby')).toBe(
      within(card).getByRole('heading', { level: 3 }).id,
    )
    expect(within(card).getByRole('heading', { level: 3 }).textContent).toBe(main.title)
    expect(card.textContent).toContain(`${main.year} · Caso`)
    expect(card.textContent).toContain(main.highlight.context)
    expect(card.textContent).toContain(main.highlight.decision)
    expect(card.textContent).toContain(main.highlight.result)
    expect(card.querySelectorAll('.ui-tag')).toHaveLength(main.tags.length)
  })

  it('a figura traz o desenho animado, decorativo, no canto', () => {
    render('pt')
    const wire = screen.getByRole('article').querySelector('svg.wireframe')
    expect(wire).toBeTruthy()
    expect(wire?.closest('[aria-hidden="true"]')).toBeTruthy()
  })

  it('o botão leva ao estudo de caso', () => {
    render('pt')
    const cta = within(screen.getByRole('article')).getByRole('link', {
      name: /^Ler estudo de caso/,
    })
    expect(cta.getAttribute('href')).toBe(`/pt/projetos/${main.slug}`)
  })

  it('mais dois em lista, cada um levando ao caso, com ano, título e etiquetas', () => {
    render('pt')
    const section = screen.getByRole('region', { name: 'Projeto em destaque' })
    const rows = within(section)
      .getAllByRole('link')
      .filter((link) =>
        rest.slice(0, 2).some((p) => link.getAttribute('href') === `/pt/projetos/${p.slug}`),
      )
    expect(hrefs(rows)).toEqual(rest.slice(0, 2).map((p) => `/pt/projetos/${p.slug}`))
    rows.forEach((row, index) => {
      const project = rest[index]
      expect(row.textContent).toContain(String(project.year))
      expect(row.textContent).toContain(project.title)
      expect(row.textContent).toContain(project.tags.join(' · '))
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
    expect(container.textContent).toContain(first.highlight.context)
    for (const link of screen.getAllByRole('link')) {
      expect(link.getAttribute('href')).toMatch(/^\/en\/projetos/)
    }
  })
})

describe('fonte dos dados', () => {
  it('um projeto open source marcado como destaque não vira caso nem link de caso', () => {
    const open = getProjects('pt').find((project) => project.kind === 'open')
    if (!open) throw new Error('falta projeto open nos dados')
    render('pt', [{ ...open, featured: true }, ...featured])
    expect(screen.getByRole('article').textContent).toContain(main.title)
    for (const link of screen.getAllByRole('link'))
      expect(link.getAttribute('href')).not.toBe(`/pt/projetos/${open.slug}`)
  })

  it('sem nenhum caso em destaque a seção não monta o cartão nem a lista, só o link para a lista', () => {
    render('pt', [])
    expect(screen.queryByRole('article')).toBeNull()
    const hrefsLeft = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefsLeft).toContain('/pt/projetos')
    expect(hrefsLeft.every((href) => href === '/pt/projetos')).toBe(true)
  })
})
