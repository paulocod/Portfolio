import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { STACK } from '@/lib/content/stack'
import { getStackUsage } from '@/lib/content/usage'
import { en, pt } from '@/messages'
import AboutPage from './AboutPage'
import { stackHref } from './stackHref'

const render = (
  locale: 'en' | 'pt',
  photo: { src: string; width: number; height: number } | null = null,
) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <AboutPage photo={photo} />
    </NextIntlClientProvider>,
  )

const region = (name: string) => screen.getByRole('region', { name, hidden: true })

const named = (expected: string) => (name: string) => name.replace(/\s+,/g, ',') === expected

describe('cabeçalho do Sobre', () => {
  it('tem um h1 só, "Sobre mim", com a segunda palavra à parte, e o 私 marcado como japonês', () => {
    const { container } = render('pt')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const title = screen.getByRole('heading', { level: 1, name: 'Sobre mim' })
    expect(title.lastElementChild?.textContent).toBe('mim')
    expect(container.textContent).toContain('Sobre · 私')
    expect(container.querySelector('span[lang="ja"]')?.textContent).toBe('私')
  })
})

describe('foto do Sobre', () => {
  it('mostra o retrato do Paulo por padrão, com o texto alternativo, e não o lugar reservado', () => {
    mount(
      <NextIntlClientProvider locale="pt" messages={pt}>
        <AboutPage />
      </NextIntlClientProvider>,
    )
    const image = screen.getByRole('img', { name: pt.About.Photo.Alt, hidden: true })
    expect(image.getAttribute('src')).toMatch(/profile-pic-sm\.jpeg/)
    expect(screen.queryByText(pt.About.Photo.Placeholder)).toBeNull()
  })
})

describe('seções do Sobre', () => {
  it('na ordem: O que eu faço, Stack, Filosofia de engenharia e Como penso e trabalho, cada uma com a âncora do índice', () => {
    render('pt')
    const names = ['O que eu faço', 'Stack', 'Filosofia de engenharia', 'Como penso e trabalho']
    const sections = names.map(region)
    expect(sections.map((section) => section.id)).toEqual([
      'o-que-eu-faco',
      'stack',
      'filosofia',
      'como-penso',
    ])
    for (let index = 1; index < sections.length; index++)
      expect(
        sections[index - 1].compareDocumentPosition(sections[index]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    for (const [index, section] of sections.entries())
      expect(within(section).getByRole('heading', { level: 2 }).textContent).toBe(names[index])
    expect(screen.queryByText('Interesses técnicos')).toBeNull()
  })

  it('o índice "Nesta página" liga cada seção pela âncora, com os nomes curtos, e marca só a primeira', () => {
    render('pt')
    const [nav, ...others] = screen.getAllByRole('navigation', { hidden: true })
    expect(others).toHaveLength(0)
    expect(nav.getAttribute('aria-label')).toBe('Nesta página')
    const links = within(nav).getAllByRole('link', { hidden: true })
    expect(links.map((link) => [link.getAttribute('href'), link.textContent])).toEqual([
      ['#o-que-eu-faco', 'O que eu faço'],
      ['#stack', 'Stack'],
      ['#filosofia', 'Filosofia'],
      ['#como-penso', 'Como penso'],
    ])
    for (const link of links) {
      const target = document.getElementById((link.getAttribute('href') ?? '').slice(1))
      expect(target?.tagName).toBe('SECTION')
    }
    expect(nav.querySelectorAll('[aria-current="location"]')).toHaveLength(1)
    expect(links[0].getAttribute('aria-current')).toBe('location')
  })
})

describe('stack do Sobre', () => {
  it('item usado por projeto leva aos projetos, e o nome acessível diz o nível e o destino', () => {
    render('pt')
    const stack = region('Stack')
    const linked = STACK.filter((item) => getStackUsage('pt', item.id).projects.length > 0)
    expect(linked.length).toBeGreaterThan(0)
    for (const item of linked) {
      const link = within(stack).getByRole('link', {
        name: named(
          `${item.name}, ${pt.About.Stack.Levels[item.level]}. Projetos com ${item.name}`,
        ),
      })
      expect(link.getAttribute('href')).toBe(stackHref('pt', item.id))
      expect(link.dataset.level).toBe(item.level)
      const dot = link.firstElementChild as HTMLElement
      expect(dot.textContent).toBe('')
      expect(isInaccessible(dot)).toBe(true)
    }
  })

  it('item sem projeto é só uma etiqueta, sem link, que ainda diz o nível', () => {
    render('pt')
    const stack = region('Stack')
    const plain = STACK.filter((item) => getStackUsage('pt', item.id).projects.length === 0)
    expect(plain.length).toBeGreaterThan(0)
    for (const item of plain) {
      expect(
        within(stack).queryByRole('link', { name: (name) => name.startsWith(`${item.name},`) }),
        item.id,
      ).toBeNull()
      const chip = within(stack).getByText(item.name).parentElement as HTMLElement
      expect(chip.dataset.level, item.id).toBe(item.level)
      expect(chip.textContent, item.id).toContain(`, ${pt.About.Stack.Levels[item.level]}`)
      expect(chip.closest('a'), item.id).toBeNull()
    }
  })

  it('mostra a categoria Observabilidade com as suas ferramentas', () => {
    render('pt')
    const heading = within(region('Stack')).getByRole('heading', {
      level: 3,
      name: pt.About.Stack.Categories.observability,
    })
    const group = heading.parentElement as HTMLElement
    for (const name of ['OpenTelemetry', 'Grafana', 'Prometheus'])
      expect(within(group).getByText(name)).toBeTruthy()
  })
})

describe('chamada final do Sobre', () => {
  it('fecha com "Ver o que eu construí", "Projetos →" e "Falar comigo"', () => {
    render('pt')
    const cta = region('Ver o que eu construí')
    expect(within(cta).getByRole('heading', { level: 2 }).textContent).toBe('Ver o que eu construí')
    const projects = within(cta).getByRole('link', { name: 'Projetos →' })
    expect(projects.getAttribute('href')).toBe('/pt/projetos')
    const contact = within(cta).getByRole('link', { name: 'Falar comigo' })
    expect(contact.getAttribute('href')).toBe('/pt/contato')
  })
})

describe('estrutura do Sobre', () => {
  it('não declara landmarks próprios nem links vazios', () => {
    const { container } = render('pt')
    for (const role of ['main', 'banner', 'contentinfo'] as const)
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
    for (const link of container.querySelectorAll('a'))
      expect(link.getAttribute('href')).not.toBe('#')
  })

  it('todo id é único e todo aria-labelledby aponta para um título existente', () => {
    for (const locale of ['pt', 'en'] as const) {
      const { container, unmount } = render(locale)
      const ids = [...container.querySelectorAll('[id]')].map((node) => node.id)
      expect(new Set(ids).size).toBe(ids.length)
      const references = [...container.querySelectorAll('[aria-labelledby]')].map(
        (node) => node.getAttribute('aria-labelledby') ?? '',
      )
      expect(references).toHaveLength(6)
      for (const reference of references) expect(ids).toContain(reference)
      unmount()
    }
  })
})

describe('Sobre em inglês', () => {
  it('traduz as seções, a stack, o índice e a chamada final, com rotas em /en', () => {
    const { container } = render('en')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('About me')
    for (const label of [
      'What I do',
      'Data and messaging',
      'Used in production',
      'Engineering philosophy',
      'How I think and work',
      'See what I built',
    ])
      expect(container.textContent).toContain(label)
    expect(screen.getByRole('navigation', { hidden: true }).getAttribute('aria-label')).toBe(
      'On this page',
    )
    const rabbitmq = screen.getByRole('link', {
      name: named('RabbitMQ, Used in production. Projects with RabbitMQ'),
    })
    expect(rabbitmq.getAttribute('href')).toBe(stackHref('en', 'rabbitmq'))
    expect(screen.getByRole('link', { name: 'Talk to me' }).getAttribute('href')).toBe(
      '/en/contato',
    )
    for (const link of container.querySelectorAll('a[href^="/"]'))
      expect(link.getAttribute('href')).toMatch(/^\/en\//)
  })
})
