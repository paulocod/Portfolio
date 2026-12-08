import { render, screen, within } from '@testing-library/react'
import { createTranslator, NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { getProjects, type Project } from '@/lib/content/projects'
import { pt } from '@/messages'
import ProjectCard from './ProjectCard'

const base = getProjects('pt')[0]

const REPOSITORY = 'https://github.com/exemplo/repositorio'

const SITE = 'https://exemplo.dev'

const t = createTranslator({ locale: 'pt', messages: pt, namespace: 'Projects' })

const mount = (overrides: Partial<Project>, stats?: { stars: number; forks: number }) =>
  render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <ul>
        <ProjectCard project={{ ...base, ...overrides }} stats={stats} />
      </ul>
    </NextIntlClientProvider>,
  )

const links = () => screen.queryAllByRole('link', { hidden: true })

describe('links do cartão de projeto', () => {
  it('com repositório e site, mostra os dois botões, cada um para o seu endereço', () => {
    mount({ repository: REPOSITORY, url: SITE })
    expect(
      screen.getByRole('link', { name: new RegExp(pt.Projects.Links.Repository) }),
    ).toHaveProperty('href', REPOSITORY)
    expect(screen.getByRole('link', { name: new RegExp(pt.Projects.Links.Site) })).toHaveProperty(
      'href',
      `${SITE}/`,
    )
  })

  const button = (name: string) => screen.queryByRole('button', { name: new RegExp(name) })

  it('só com repositório, o botão do site fica visível e desabilitado', () => {
    mount({ repository: REPOSITORY, url: undefined })
    expect(links()).toHaveLength(1)
    expect(links()[0]).toHaveProperty('href', REPOSITORY)
    expect(button(pt.Projects.Links.Site)).toHaveProperty('disabled', true)
    expect(button(pt.Projects.Links.Repository)).toBeNull()
  })

  it('só com site, o botão do repositório fica visível e desabilitado', () => {
    mount({ repository: undefined, url: SITE })
    expect(links()).toHaveLength(1)
    expect(links()[0]).toHaveProperty('href', `${SITE}/`)
    expect(button(pt.Projects.Links.Repository)).toHaveProperty('disabled', true)
    expect(button(pt.Projects.Links.Site)).toBeNull()
  })

  it('sem nenhum dos dois, os dois botões ficam desabilitados e não há link', () => {
    mount({ repository: undefined, url: undefined })
    expect(links()).toHaveLength(0)
    expect(button(pt.Projects.Links.Repository)).toHaveProperty('disabled', true)
    expect(button(pt.Projects.Links.Site)).toHaveProperty('disabled', true)
  })

  it('com os dois links, não sobra botão desabilitado', () => {
    mount({ repository: REPOSITORY, url: SITE })
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('nenhum link leva à página de detalhe do projeto', () => {
    mount({ repository: REPOSITORY, url: SITE })
    for (const link of links()) expect(link.getAttribute('href')).not.toContain('/projetos/')
  })

  it('os links abrem em outra aba, sem repassar o referenciador, e avisam disso', () => {
    mount({ repository: REPOSITORY, url: SITE })
    for (const link of links()) {
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      expect(within(link).getByText(pt.Layout.NewTab, { exact: false })).toBeTruthy()
    }
  })

  it('o nome do botão se liga ao título do projeto, para os links de cartões diferentes não se confundirem', () => {
    mount({ repository: REPOSITORY, url: SITE })
    const title = screen.getByRole('heading', { name: base.title, hidden: true })
    expect(title.id).not.toBe('')
    expect(links()).toHaveLength(2)
    for (const link of links()) expect(link.getAttribute('aria-describedby')).toBe(title.id)
  })
})

describe('métricas do GitHub no cartão', () => {
  it('mostra estrelas e forks quando o repositório tem números', () => {
    mount({ repository: REPOSITORY }, { stars: 12, forks: 3 })
    expect(screen.getByText(t('Stats.Stars', { count: 12 }))).toBeTruthy()
    expect(screen.getByText(t('Stats.Forks', { count: 3 }))).toBeTruthy()
  })

  it('usa o singular para um só', () => {
    mount({ repository: REPOSITORY }, { stars: 1, forks: 1 })
    expect(screen.getByText(t('Stats.Stars', { count: 1 }))).toBeTruthy()
    expect(screen.getByText(t('Stats.Forks', { count: 1 }))).toBeTruthy()
  })

  it('sem números, o cartão não mostra estrelas nem forks', () => {
    const { container } = mount({ repository: REPOSITORY })
    expect(container.textContent).not.toMatch(/estrela|fork/i)
  })
})

describe('imagem do cartão', () => {
  it('sem imagem, mostra a moldura com o tema do projeto', () => {
    const { container } = mount({ image: undefined, theme: 'mobile' })
    expect(container.querySelector('[data-media-placeholder]')?.textContent).toBe(
      pt.Projects.Themes.mobile,
    )
    expect(container.querySelector('img')).toBeNull()
  })

  it('a imagem fica centrada, e só vai para o topo quando o projeto pede', () => {
    const image = { src: '/captura.png', width: 1200, height: 800, alt: 'Tela do painel' }
    const { unmount } = mount({ image })
    expect(screen.getByRole('img', { name: 'Tela do painel' }).getAttribute('data-focus')).toBe(
      'center',
    )
    unmount()
    mount({ image: { ...image, focus: 'top' } })
    expect(screen.getByRole('img', { name: 'Tela do painel' }).getAttribute('data-focus')).toBe(
      'top',
    )
  })

  it('com imagem, mostra a figura com o texto alternativo e sem o texto de moldura', () => {
    mount({ image: { src: '/captura.png', width: 1200, height: 800, alt: 'Tela do painel' } })
    const image = screen.getByRole('img', { name: 'Tela do painel' })
    expect(image.getAttribute('src')).toContain('captura.png')
    expect(document.querySelector('[data-media-placeholder]')).toBeNull()
  })
})
