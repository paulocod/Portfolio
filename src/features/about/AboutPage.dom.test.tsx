import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { getStackByCategory, STACK, STACK_LEVELS } from '@/lib/content/stack'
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

const texts = (elements: Element[]) => elements.map((element) => element.textContent)

const named = (expected: string) => (name: string) => name.replace(/\s+,/g, ',') === expected

const items = (scope: HTMLElement) => within(scope).getAllByRole('listitem', { hidden: true })

describe('cabeçalho do Sobre', () => {
  it('tem um h1 só, "Sobre mim", com a segunda palavra à parte, e o 私 marcado como japonês', () => {
    const { container } = render('pt')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const title = screen.getByRole('heading', { level: 1, name: 'Sobre mim' })
    expect(title.lastElementChild?.textContent).toBe('mim')
    expect(title.lastElementChild?.className).toBe('about-hero__outline')
    expect(container.textContent).toContain('Sobre · 私')
    expect(container.querySelector('span[lang="ja"]')?.textContent).toBe('私')
  })

  it('o cabeçalho é a região nomeada pelo h1', () => {
    render('pt')
    expect(within(region('Sobre mim')).getByRole('heading', { level: 1 })).toBeTruthy()
  })

  it('traz a frase de apresentação com o texto curto à parte, sem os marcos de carreira', () => {
    render('pt')
    const lead = screen.getByText(/^Engenheiro de software/)
    expect(lead.textContent).toBe(
      'Engenheiro de software com foco em backend, hoje liderando tecnicamente um time. [Duas frases sobre de onde você vem e o que gosta de resolver.]',
    )
    expect(within(lead).getByText(/^\[Duas frases/).className).toBe('about-hero__more')
  })

  it('o ponto do rótulo é decorativo', () => {
    const { container } = render('pt')
    const eyebrow = container.querySelector('span[lang="ja"]')?.closest('p') as HTMLElement
    const dot = eyebrow.firstElementChild as HTMLElement
    expect(dot.textContent).toBe('')
    expect(isInaccessible(dot)).toBe(true)
  })

  it('os planos ficam depois do texto', () => {
    const { container } = render('pt')
    const lead = screen.getByText(/^Engenheiro de software/)
    const layers = container.querySelector('.about-layers') as HTMLElement
    expect(lead.compareDocumentPosition(layers) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('sem arquivo, o plano da foto mostra só o marcador decorativo', () => {
    const { container } = render('pt')
    expect(container.querySelector('img')).toBeNull()
    const placeholder = screen.getByText('sua foto aqui')
    expect(isInaccessible(placeholder)).toBe(true)
  })

  it('com o arquivo da foto, o plano da frente traz a imagem com o alt do i18n, sem o marcador', () => {
    render('pt', { src: '/sobre.jpg', width: 680, height: 600 })
    const image = screen.getByRole('img', { name: pt.About.Photo.Alt })
    expect(image.closest('.about-layer--photo')).toBeTruthy()
    expect(screen.queryByText('sua foto aqui')).toBeNull()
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

  it('"O que eu faço" tem cinco áreas numeradas, com título em h3 e frase, sem tags', () => {
    render('pt')
    const areas = region('O que eu faço')
    expect(areas.textContent).not.toContain('5 áreas')
    const list = items(areas)
    expect(list).toHaveLength(5)
    expect(
      list.map((item) => [
        item.firstElementChild?.textContent,
        within(item).getByRole('heading', { level: 3 }).textContent,
        item.querySelector('p')?.textContent,
      ]),
    ).toEqual([
      ['01', 'Backend e APIs', 'Serviços com contratos claros e bancos bem modelados.'],
      ['02', 'Arquitetura distribuída', 'Fronteiras, eventos e contratos que aguentam crescer.'],
      ['03', 'Nuvem e infraestrutura', 'Infra como código, pipelines e observabilidade.'],
      [
        '04',
        'IoT e dispositivos',
        'Do firmware ao backend: identidade, sincronização e atualização.',
      ],
      ['05', 'Liderança técnica', 'Revisão, planejamento e mentoria para o time entregar bem.'],
    ])
    for (const item of list) expect(isInaccessible(item.firstElementChild as Element)).toBe(true)
    expect(areas.querySelector('.ui-tag')).toBeNull()
  })

  it('a filosofia de engenharia tem quatro regras numeradas, com título em h3 e texto', () => {
    render('pt')
    const philosophy = region('Filosofia de engenharia')
    expect(philosophy.textContent).not.toContain('Quatro regras')
    const list = items(philosophy)
    expect(list).toHaveLength(4)
    expect(list[0].firstElementChild?.textContent).toBe('01')
    expect(isInaccessible(list[0].firstElementChild as Element)).toBe(true)
    expect(within(list[0]).getByRole('heading', { level: 3 }).textContent).toBe(
      'O simples primeiro',
    )
    expect(list[0].querySelector('p')?.textContent).toBe(
      'A solução mais chata que resolve costuma ser a certa. Complexidade entra quando o dado pede.',
    )
  })

  it('"Como penso e trabalho" tem quatro princípios numerados, só com o título', () => {
    render('pt')
    const method = region('Como penso e trabalho')
    expect(method.textContent).not.toContain('4 princípios')
    const list = items(method)
    expect(texts(list.map((item) => within(item).getByRole('heading', { level: 3 })))).toEqual([
      'Escopo fechado primeiro',
      'Teste antes do código',
      'Decisão escrita',
      'Revisão de fora',
    ])
    expect(texts(list.map((item) => item.firstElementChild as Element))).toEqual([
      '01',
      '02',
      '03',
      '04',
    ])
    for (const item of list) {
      expect(isInaccessible(item.firstElementChild as Element)).toBe(true)
      expect(item.querySelector('p')).toBeNull()
    }
  })
})

describe('stack do Sobre', () => {
  it('tem os 24 itens do modelo de conteúdo em quatro categorias em h3, na ordem do modelo, sem contagem', () => {
    render('pt')
    const stack = region('Stack')
    expect(stack.textContent).not.toContain('24 itens')
    expect(stack.textContent).not.toContain('categorias')
    expect(texts(within(stack).getAllByRole('heading', { level: 3 }))).toEqual([
      'Linguagens',
      'Dados e mensageria',
      'Nuvem e infra',
      'Frameworks e testes',
    ])
    const links = within(stack).getAllByRole('link')
    expect(links).toHaveLength(24)
    expect(links.map((link) => link.querySelector('.about-stack__name')?.textContent)).toEqual(
      getStackByCategory().flatMap((group) => group.items.map((item) => item.name)),
    )
  })

  it('cada item leva aos projetos que o usam, e o nome acessível diz o nível e o destino', () => {
    render('pt')
    const stack = region('Stack')
    for (const item of STACK) {
      const link = within(stack).getByRole('link', {
        name: named(
          `${item.name}, ${pt.About.Stack.Levels[item.level]}. Projetos com ${item.name}`,
        ),
      })
      expect(link.getAttribute('href')).toBe(stackHref('pt', item.id))
      expect(link.classList.contains(`about-stack__item--${item.level}`)).toBe(true)
      const dot = link.firstElementChild as HTMLElement
      expect(dot.textContent).toBe('')
      expect(isInaccessible(dot)).toBe(true)
    }
  })

  it('a legenda "Níveis" fica no cabeçalho, logo depois do título, uma vez só, com os três níveis', () => {
    render('pt')
    const stack = region('Stack')
    const legend = within(stack).getByRole('list', { name: 'Níveis' })
    expect(within(stack).getAllByRole('list', { name: 'Níveis' })).toHaveLength(1)
    expect(legend.previousElementSibling).toBe(
      within(stack).getByRole('heading', { level: 2, name: 'Stack' }),
    )
    const levels = items(legend)
    expect(texts(levels)).toEqual(['Uso todo dia', 'Já usei em produção', 'Estudando'])
    expect(
      levels.map((level) =>
        STACK_LEVELS.find((name) => level.classList.contains(`about-stack__level--${name}`)),
      ),
    ).toEqual([...STACK_LEVELS])
    for (const level of levels)
      expect(isInaccessible(level.firstElementChild as Element)).toBe(true)
  })

  it('diz que cada item leva aos projetos', () => {
    render('pt')
    expect(
      within(region('Stack')).getByText('Cada item leva aos projetos que o usam →'),
    ).toBeTruthy()
  })
})

describe('chamada final do Sobre', () => {
  it('fecha com "Ver o que eu construí", "Projetos →" e "Falar comigo"', () => {
    render('pt')
    const cta = region('Ver o que eu construí')
    expect(within(cta).getByRole('heading', { level: 2 }).textContent).toBe('Ver o que eu construí')
    const projects = within(cta).getByRole('link', { name: 'Projetos →' })
    expect(projects.getAttribute('href')).toBe('/pt/projetos')
    expect(projects.classList.contains('ui-button--primary')).toBe(true)
    const contact = within(cta).getByRole('link', { name: 'Falar comigo' })
    expect(contact.getAttribute('href')).toBe('/pt/contato')
    expect(contact.classList.contains('ui-button--secondary')).toBe(true)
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
    const kafka = screen.getByRole('link', {
      name: named('Kafka, Used in production. Projects with Kafka'),
    })
    expect(kafka.getAttribute('href')).toBe(stackHref('en', 'kafka'))
    expect(screen.getByRole('link', { name: 'Talk to me' }).getAttribute('href')).toBe(
      '/en/contato',
    )
    for (const link of container.querySelectorAll('a[href^="/"]'))
      expect(link.getAttribute('href')).toMatch(/^\/en\//)
  })
})
