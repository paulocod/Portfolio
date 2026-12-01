import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import ProjectsPage from './ProjectsPage'
import { projects } from './projects'
import type { ProjectsQuery } from './projectsQuery'

const render = (locale: 'en' | 'pt', query: ProjectsQuery = { view: 'grade', theme: null }) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ProjectsPage query={query} />
    </NextIntlClientProvider>,
  )

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

const forms = (html: string) => [...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/g)]

const tagsOf = (html: string, tag: string) => html.match(new RegExp(`<${tag}\\b[^>]*>`, 'g')) ?? []

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content.replace(/></g, '> <')),
  }))

describe('dados', () => {
  it('são seis projetos: cinco estudos de caso e um open source, com slugs únicos', () => {
    expect(projects).toHaveLength(6)
    expect(new Set(projects.map((item) => item.slug)).size).toBe(6)
    expect(projects.filter((item) => item.kind === 'open')).toHaveLength(1)
    expect(projects[5].kind).toBe('open')
  })

  it('todo projeto tem textos nos dois idiomas', () => {
    for (const messages of [pt, en]) {
      for (const { slug } of projects) {
        const item = (messages.Projects.Items as Record<string, { title: string; tags: string[] }>)[
          slug
        ]
        expect(item.title.length).toBeGreaterThan(0)
        expect(item.tags.length).toBeGreaterThan(0)
      }
    }
  })
})

describe('página de projetos em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Projetos", e a etiqueta com o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Projetos')
    expect(visibleText(html)).toContain('03 — Projetos · 作品')
    expect(html).toMatch(/<span lang="ja">作品<\/span>/)
  })

  it('a lista é semântica: ul nomeada com seis itens', () => {
    expect(html).toMatch(/<ul class="projects__grid" aria-label="Lista de projetos">/)
    expect(html.match(/<li class="projects__item">/g)).toHaveLength(6)
  })

  it('mostra o contador pelo tamanho da lista', () => {
    expect(visibleText(html)).toContain('06 projetos · mais recentes primeiro')
  })

  it('cada estudo de caso é um link para a sua página, nomeado pelo título e descrito pelo texto', () => {
    const links = anchors(html).filter((item) => item.attributes.includes('project-card'))
    const cases = links.filter((item) => !item.attributes.includes('project-card--open'))
    expect(cases.map((item) => item.href)).toEqual([
      '/pt/projetos/plataforma-de-servicos',
      '/pt/projetos/rede-de-maquinas',
      '/pt/projetos/pagamentos-e-cobranca',
      '/pt/projetos/infra-como-codigo',
      '/pt/projetos/pipelines-de-entrega',
    ])
    for (const link of cases) {
      expect(link.attributes).toMatch(/aria-labelledby="project-([a-z-]+)-title project-\1-cta"/)
      expect(link.attributes).toMatch(/aria-describedby="project-[a-z-]+-text"/)
    }
    expect(cases[0].text).toBe(
      '[01] · [AAAA] Plataforma de serviços Fronteiras entre serviços, eventos e contratos. [MÉTRICA] de impacto. TypeScript Eventos Postgres Ler estudo de caso →',
    )
  })

  it('o último é o open source: borda tracejada, selo, link externo que abre em nova aba e avisa', () => {
    const open = anchors(html).find((item) => item.attributes.includes('project-card--open'))
    expect(open?.href).toBe('https://github.com/paulocod')
    expect(open?.attributes).toContain('target="_blank"')
    expect(open?.attributes).toContain('rel="noopener noreferrer"')
    expect(open?.attributes).toContain(
      'aria-labelledby="project-projeto-pessoal-title project-projeto-pessoal-cta"',
    )
    expect(open?.attributes).toContain('aria-describedby="project-projeto-pessoal-text"')
    expect(open?.text).toContain('Open source')
    expect(open?.text).toContain('Ver código ↗')
    expect(open?.text).toContain('(abre em nova aba)')
  })

  it('o aviso de nova aba faz parte do nome acessível do link externo', () => {
    expect(html).toMatch(
      /<span id="project-projeto-pessoal-cta" class="project-card__cta">[\s\S]*?\(abre em nova aba\)/,
    )
  })

  it('o cursor VER aparece sobre todos os cards', () => {
    const cards = anchors(html).filter((item) => item.attributes.includes('project-card'))
    expect(cards).toHaveLength(6)
    for (const card of cards) expect(card.attributes).toContain('data-cursor="view"')
  })

  it('cada título de card é um h2, sem pular nível depois do h1', () => {
    expect(html.match(/<h2 id="project-[a-z-]+-title"/g)).toHaveLength(6)
    expect(html).not.toContain('<h3')
  })

  it('o desenho animado só aparece nos cinco estudos de caso, decorativo', () => {
    expect(html.match(/class="wireframe"/g)).toHaveLength(5)
  })

  it('as etiquetas usam o Tag de src/ui', () => {
    expect(html.match(/<span class="ui-tag">/g)).toHaveLength(13)
    expect(html).not.toContain('project-card__tag"')
  })

  it('o botão do bloco final é o ButtonLink de src/ui', () => {
    expect(html).toMatch(
      /<a class="ui-button ui-button--primary projects-cta__button" href="\/pt\/contato">/,
    )
  })

  it('fecha com um bloco de contato, com um só botão para o contato', () => {
    expect(visibleText(html)).toContain('Tem um problema parecido?')
    const buttons = anchors(html).filter((item) => item.attributes.includes('projects-cta__button'))
    expect(buttons).toHaveLength(1)
    expect(buttons[0].href).toBe('/pt/contato')
    expect(buttons[0].text).toBe('Escrever →')
  })

  it('não declara landmarks próprios, que vêm do layout', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav']) expect(html).not.toContain(tag)
  })
})

describe('filtro por tema na URL, sem JavaScript', () => {
  const filterForm = (html: string) =>
    forms(html).find(([, , content]) => content.includes('name="tema"'))

  it('é um formulário GET para a própria página, com um chip por tema e o Todos', () => {
    const form = filterForm(render('pt'))
    expect(form?.[1]).toContain('method="get"')
    expect(form?.[1]).toContain('action="/pt/projetos#projetos-filtros"')
    const chips = tagsOf(form?.[2] ?? '', 'button')
    expect(chips).toHaveLength(5)
    for (const chip of chips) {
      expect(chip).toContain('type="submit"')
      expect(chip).toContain('class="ui-chip"')
    }
    expect(chips[0]).not.toContain('name=')
    expect(chips.slice(1).map((chip) => /value="([^"]*)"/.exec(chip)?.[1])).toEqual([
      'backend',
      'infra',
      'iot',
      'open-source',
    ])
    expect(spaced(form?.[2] ?? '')).toBe('Todos Backend Infra IoT Open source')
  })

  it('a faixa de filtros fica fora do contêiner da lista, para a linha ir de ponta a ponta', () => {
    expect(render('pt')).toMatch(
      /<div id="projetos-filtros" class="projects__band"><div class="page-container projects__bar"><form class="projects__filters"/,
    )
  })

  it('os dois formulários voltam à faixa de filtros pelo fragmento, sem depender de script', () => {
    const html = render('pt')
    const actions = forms(html).map(([, attributes]) => /action="([^"]*)"/.exec(attributes)?.[1])
    expect(actions).toEqual(['/pt/projetos#projetos-filtros', '/pt/projetos#projetos-filtros'])
    expect(html.match(/id="projetos-filtros"/g)).toHaveLength(1)
    const en = forms(render('en')).map(([, attributes]) => /action="([^"]*)"/.exec(attributes)?.[1])
    expect(en).toEqual(['/en/projetos#projetos-filtros', '/en/projetos#projetos-filtros'])
  })

  it('os chips formam um grupo nomeado', () => {
    expect(filterForm(render('pt'))?.[2]).toMatch(
      /<fieldset class="projects__chips" aria-label="Filtrar por tema">/,
    )
  })

  it('sem tema, o Todos fica ligado e os seis aparecem', () => {
    const html = render('pt')
    const chips = tagsOf(filterForm(html)?.[2] ?? '', 'button')
    expect(chips[0]).toContain('aria-pressed="true"')
    for (const chip of chips.slice(1)) expect(chip).toContain('aria-pressed="false"')
    expect(html.match(/<li class="projects__item/g)).toHaveLength(6)
  })

  it('com tema, só o chip dele fica ligado, a lista filtra e o contador acompanha', () => {
    const html = render('pt', { view: 'grade', theme: 'infra' })
    const chips = tagsOf(filterForm(html)?.[2] ?? '', 'button')
    expect(chips.filter((chip) => chip.includes('aria-pressed="true"'))).toEqual([
      expect.stringContaining('value="infra"'),
    ])
    const hrefs = anchors(html)
      .filter((item) => item.attributes.includes('project-card'))
      .map((item) => item.href)
    expect(hrefs).toEqual(['/pt/projetos/infra-como-codigo', '/pt/projetos/pipelines-de-entrega'])
    expect(visibleText(html)).toContain('02 projetos · mais recentes primeiro')
  })

  it('o número do cartão é a posição na lista completa, não na filtrada', () => {
    const html = render('pt', { view: 'grade', theme: 'infra' })
    expect(spaced(html)).toContain('[04] · [AAAA] Infra como código')
  })

  it('na vista em lista, o filtro leva a vista num campo oculto, para não perdê-la', () => {
    const grade = filterForm(render('pt'))?.[2] ?? ''
    expect(grade).not.toContain('name="vista"')
    const lista = filterForm(render('pt', { view: 'lista', theme: null }))?.[2] ?? ''
    expect(lista).toContain('<input type="hidden" name="vista" value="lista"/>')
  })
})

describe('vista na URL, sem JavaScript', () => {
  const viewForm = (html: string) =>
    forms(html).find(([, , content]) => content.includes('ui-view-toggle'))

  it('é um formulário GET com o botão de vista, um submit por vista', () => {
    const form = viewForm(render('pt'))
    expect(form?.[1]).toContain('method="get"')
    expect(form?.[1]).toContain('action="/pt/projetos#projetos-filtros"')
    expect(form?.[2]).toContain('<fieldset aria-label="Vista" class="ui-view-toggle">')
    const [grid, list] = tagsOf(form?.[2] ?? '', 'button')
    expect(grid).toContain('type="submit"')
    expect(grid).toContain('name="vista"')
    expect(grid).toContain('value="grade"')
    expect(grid).toContain('aria-label="Grade"')
    expect(list).toContain('value="lista"')
    expect(list).toContain('aria-label="Lista"')
  })

  it('o botão ligado acompanha a URL', () => {
    const [grid, list] = tagsOf(viewForm(render('pt'))?.[2] ?? '', 'button')
    expect(grid).toContain('aria-pressed="true"')
    expect(list).toContain('aria-pressed="false"')
    const [gridOff, listOn] = tagsOf(
      viewForm(render('pt', { view: 'lista', theme: null }))?.[2] ?? '',
      'button',
    )
    expect(gridOff).toContain('aria-pressed="false"')
    expect(listOn).toContain('aria-pressed="true"')
  })

  it('com tema, a vista leva o tema num campo oculto, para não perdê-lo', () => {
    expect(viewForm(render('pt'))?.[2]).not.toContain('name="tema"')
    expect(viewForm(render('pt', { view: 'grade', theme: 'iot' }))?.[2]).toContain(
      '<input type="hidden" name="tema" value="iot"/>',
    )
  })
})

describe('vista em grade', () => {
  it('o primeiro estudo de caso da lista filtrada é o destaque, e só ele', () => {
    const html = render('pt')
    const featured = anchors(html).filter((item) =>
      item.attributes.includes('project-card--featured'),
    )
    expect(featured.map((item) => item.href)).toEqual(['/pt/projetos/plataforma-de-servicos'])
    const infra = anchors(render('pt', { view: 'grade', theme: 'infra' })).filter((item) =>
      item.attributes.includes('project-card--featured'),
    )
    expect(infra.map((item) => item.href)).toEqual(['/pt/projetos/infra-como-codigo'])
  })

  it('o destaque leva o desenho numa moldura decorativa de tamanho reservado, e não no canto', () => {
    const html = render('pt')
    const card = /<a class="project-card project-card--featured"[\s\S]*?<\/a>/.exec(html)?.[0] ?? ''
    const top =
      /<span class="project-card__top">[\s\S]*?<\/span><\/span>|<span class="project-card__top">[\s\S]*?<h2/.exec(
        card,
      )?.[0] ?? ''
    expect(top).not.toContain('class="wireframe"')
    expect(card).toMatch(
      /<span class="project-card__media" aria-hidden="true"><svg class="wireframe"/,
    )
    expect(html.match(/class="project-card__media"/g)).toHaveLength(1)
    expect(html.match(/class="wireframe"/g)).toHaveLength(5)
  })

  it('o open source nunca é destaque', () => {
    expect(render('pt', { view: 'grade', theme: 'open-source' })).not.toContain(
      'project-card--featured',
    )
  })
})

describe('vista em lista', () => {
  const html = render('pt', { view: 'lista', theme: null })

  it('é uma lista nomeada com os seis, em linhas', () => {
    expect(html).toMatch(/<ul class="projects__list" aria-label="Lista de projetos">/)
    expect(html).not.toContain('projects__grid')
    expect(html.match(/<li class="projects__item">/g)).toHaveLength(6)
    const rows = anchors(html).filter((item) => item.attributes.includes('project-card--row'))
    expect(rows).toHaveLength(6)
  })

  it('não tem imagem nem desenho, nem destaque', () => {
    expect(html).not.toContain('class="wireframe"')
    expect(html).not.toContain('project-card--featured')
    expect(html).not.toContain('<img')
  })

  it('mantém título, texto, etiquetas e chamada de cada projeto', () => {
    const first = anchors(html).find((item) => item.href === '/pt/projetos/plataforma-de-servicos')
    expect(first?.text).toBe(
      '[01] · [AAAA] Plataforma de serviços Fronteiras entre serviços, eventos e contratos. [MÉTRICA] de impacto. TypeScript Eventos Postgres Ler estudo de caso →',
    )
  })
})

describe('página de projetos em inglês', () => {
  const html = render('en')

  it('traduz e usa rotas em /en', () => {
    const text = visibleText(html)
    expect(text).toContain('Projects')
    expect(text).toContain('06 projects · newest first')
    expect(text).toContain('Read case study →')
    expect(text).toContain('Have a similar problem?')
    expect(spaced(html)).toContain('All Backend Infra IoT Open source')
    for (const item of anchors(html).filter((link) => !link.href.startsWith('https://'))) {
      expect(item.href).toMatch(/^\/en\//)
    }
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves e listas do mesmo tamanho', () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
          : typeof value
    expect(shape(pt.Projects)).toEqual(shape(en.Projects))
  })
})
