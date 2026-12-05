import { render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import { PROJECT_SECTIONS, type Project } from '@/lib/content/projects'
import { en, pt } from '@/messages'
import CasePage from './CasePage'

const override = vi.hoisted(() => ({ visual: null as Project['visual'] | null }))

vi.mock('@/lib/content/projects', async (original) => {
  const actual = await original<typeof import('@/lib/content/projects')>()
  return {
    ...actual,
    getProject: (...args: Parameters<typeof actual.getProject>) => {
      const project = actual.getProject(...args)
      return project && override.visual ? { ...project, visual: override.visual } : project
    },
  }
})

const render = (locale: 'en' | 'pt', slug = 'plataforma-de-servicos') =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <CasePage slug={slug} />
    </NextIntlClientProvider>,
  )

const facts = () =>
  screen
    .getAllByRole('term')
    .map((term) => [term.textContent, term.nextElementSibling?.textContent])

const precedes = (first: Element, second: Element) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('estudo de caso em português no DOM', () => {
  it('tem um h1 só, com o título simples do projeto, e o resumo logo abaixo', () => {
    render('pt')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const title = screen.getByRole('heading', { level: 1 })
    expect(title.textContent).toBe('Plataforma de serviços')
    expect(title.nextElementSibling?.textContent).toBe(
      'Fronteiras entre serviços, eventos e contratos. [MÉTRICA] de impacto.',
    )
  })

  it('a faixa de fatos traz papel, período, stack do projeto e resultado, como lista de definição', () => {
    render('pt')
    expect(facts()).toEqual([
      ['Papel', 'Tech lead'],
      ['Período', '[AAAA]–[AAAA]'],
      ['Stack', 'TypeScript · Node.js · NestJS · PostgreSQL · Kafka · AWS'],
      ['Resultado', '[N]% menos incidentes'],
    ])
    expect(screen.getAllByRole('term')[0].closest('dl')).toBeTruthy()
    expect(screen.getAllByRole('definition')).toHaveLength(4)
  })

  it('o índice lateral "Neste caso" lista as oito seções, só com o nome, com âncoras, e marca a primeira', () => {
    render('pt')
    const nav = screen.getByRole('navigation', { name: 'Neste caso' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      PROJECT_SECTIONS.map((section) => `#${section}`),
    )
    expect(links.map((link) => link.textContent)).toEqual([
      'Contexto',
      'Problema',
      'Restrições',
      'Arquitetura',
      'Decisões',
      'Resultado',
      'O que ficou de fora',
      'Aprendizados',
    ])
    expect(links[0].getAttribute('aria-current')).toBe('location')
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(1)
    expect(nav.closest('aside')).toBeTruthy()
  })

  it('termina com o projeto anterior e o próximo, que só ciclam pelos casos', () => {
    render('pt')
    const pager = screen.getByRole('navigation', { name: 'Outros projetos' })
    const [previous, next, ...rest] = within(pager).getAllByRole('link')
    expect(rest).toHaveLength(0)
    expect(previous.getAttribute('href')).toBe('/pt/projetos/pipelines-de-entrega')
    expect(next.getAttribute('href')).toBe('/pt/projetos/rede-de-maquinas')
    expect(previous.textContent).toBe('← Projeto anteriorAnteriorPipelines de entrega')
    expect(next.textContent).toBe('Próximo projetoPróximo →Rede de máquinas conectadas')
    expect(precedes(screen.getByRole('region', { name: '08 Aprendizados' }), pager)).toBe(true)
  })

  it('não declara landmarks próprios além das navegações da página', () => {
    render('pt')
    for (const role of ['main', 'banner', 'contentinfo'] as const)
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
    expect(screen.getAllByRole('navigation')).toHaveLength(2)
  })

  it('todo id é único e todo aria-labelledby aponta para um título existente', () => {
    const { container } = render('pt')
    const ids = [...container.querySelectorAll('[id]')].map((node) => node.id)
    expect(new Set(ids).size).toBe(ids.length)
    const references = [...container.querySelectorAll('[aria-labelledby]')].map(
      (node) => node.getAttribute('aria-labelledby') ?? '',
    )
    expect(references).toHaveLength(8)
    for (const reference of references) expect(ids).toContain(reference)
  })
})

describe('estudo de caso com captura de tela no DOM', () => {
  it('a figura traz a imagem com o alt do conteúdo e a legenda', () => {
    override.visual = {
      kind: 'screenshot',
      src: '/imgs/caso.png',
      width: 1600,
      height: 900,
      alt: 'Tela do painel',
      caption: 'Figura 2 · painel',
    }
    try {
      render('pt')
      const figure = screen.getByRole('figure')
      const image = within(figure).getByRole('img', { name: 'Tela do painel' })
      expect(image.tagName).toBe('IMG')
      expect(image.getAttribute('width')).toBe('1600')
      expect(image.getAttribute('height')).toBe('900')
      expect(figure.querySelector('figcaption')?.textContent).toBe('Figura 2 · painel')
    } finally {
      override.visual = null
    }
  })
})

describe('slug que não é estudo de caso', () => {
  it.each(['nao-existe', 'projeto-pessoal'])('%s dá 404', (slug) => {
    expect(() => render('pt', slug)).toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  })
})

describe('estudo de caso em inglês no DOM', () => {
  it('traduz rótulos, fatos e seções e usa rotas em /en', () => {
    const { container } = render('en', 'rede-de-maquinas')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Connected machine network')
    expect(screen.getByRole('link', { name: 'Projects' }).getAttribute('href')).toBe('/en/projetos')
    expect(screen.getByRole('navigation', { name: 'In this case' })).toBeTruthy()
    expect(facts()).toEqual([
      ['Role', 'Tech lead'],
      ['Period', '[AAAA]–[AAAA]'],
      ['Stack', 'Go · Python · AWS · DynamoDB · SQS · CloudWatch'],
      ['Outcome', '[N]% fewer incidents'],
    ])
    expect(screen.getByRole('region', { name: '07 Out of scope' })).toBeTruthy()
    const pager = screen.getByRole('navigation', { name: 'Other projects' })
    expect(pager.textContent).toContain('Previous project')
    expect(pager.textContent).toContain('Next project')
    for (const link of container.querySelectorAll('a[href^="/"]'))
      expect(link.getAttribute('href')).toMatch(/^\/en\//)
  })
})
