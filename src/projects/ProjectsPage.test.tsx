import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getProjects } from '../content/projects'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import ProjectsPage from './ProjectsPage'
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

const block = (html: string, pattern: RegExp) => pattern.exec(html)?.[0] ?? ''

const featuredOf = (html: string) =>
  block(html, /<article class="project-card project-card--featured"[\s\S]*?<\/article>/)

const gridOf = (html: string) => block(html, /<ul class="projects__grid"[\s\S]*?<\/ul>/)

const listOf = (html: string) => block(html, /<ul class="projects__list[^"]*"[\s\S]*?<\/ul>/)

const all = getProjects('pt')

describe('fonte dos dados', () => {
  it('a página lê do modelo de conteúdo em src/content, e não da lista antiga', () => {
    expect(visibleText(render('pt'))).toContain('Fronteiras entre serviços sem contrato claro.')
  })
})

describe('ids e referências de acessibilidade', () => {
  const pages: [string, ProjectsQuery][] = [
    ['grade', { view: 'grade', theme: null }],
    ['lista', { view: 'lista', theme: null }],
    ['tema infra', { view: 'grade', theme: 'infra' }],
  ]

  it.each(pages)(
    'em %s, todo id é único e todo aria-labelledby e aria-describedby aponta para um id existente',
    (_, query) => {
      for (const locale of ['pt', 'en'] as const) {
        const html = render(locale, query)
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)
        expect(ids.length).toBeGreaterThan(0)
        expect(new Set(ids).size, ids.join(' ')).toBe(ids.length)
        const references = [...html.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)].flatMap(
          ([, value]) => value.split(/\s+/),
        )
        expect(references.length).toBeGreaterThan(0)
        for (const reference of references) expect(ids, reference).toContain(reference)
      }
    },
  )
})

describe('cabeçalho', () => {
  const html = render('pt')

  it('tem um h1 só, "Projetos", e a etiqueta com o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(block(html, /<h1[\s\S]*?<\/h1>/))).toBe('Projetos')
    expect(visibleText(html)).toContain('Projetos · 作品')
    expect(html).toMatch(/<span lang="ja">作品<\/span>/)
  })

  it('não tem texto de apoio abaixo do título, como no desenho', () => {
    expect(html).not.toContain('projects-hero__lead')
  })

  it('não declara landmarks próprios, que vêm do layout', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav']) expect(html).not.toContain(tag)
  })
})

describe('filtro por tema na URL, sem JavaScript', () => {
  const filterForm = (html: string) =>
    forms(html).find(([, , content]) => content.includes('name="tema"'))

  it('é um formulário GET para a própria página, com Todos, Backend, IoT e Infra', () => {
    const form = filterForm(render('pt'))
    expect(form?.[1]).toContain('method="get"')
    expect(form?.[1]).toContain('action="/pt/projetos#projetos-filtros"')
    const chips = tagsOf(form?.[2] ?? '', 'button')
    expect(chips).toHaveLength(4)
    for (const chip of chips) {
      expect(chip).toContain('type="submit"')
      expect(chip).toContain('class="ui-chip"')
    }
    expect(chips[0]).not.toContain('name=')
    expect(chips.slice(1).map((chip) => /value="([^"]*)"/.exec(chip)?.[1])).toEqual([
      'backend',
      'iot',
      'infra',
    ])
    expect(spaced(form?.[2] ?? '')).toBe('Filtrar Todos Backend IoT Infra')
  })

  it('o rótulo "Filtrar" é só visual, e os chips formam um grupo nomeado', () => {
    const form = filterForm(render('pt'))?.[2] ?? ''
    expect(form).toMatch(/<span class="projects__label" aria-hidden="true">Filtrar<\/span>/)
    expect(form).toMatch(/<fieldset class="projects__chips" aria-label="Filtrar por tema">/)
  })

  it('a faixa de filtros fica fora do contêiner da lista, para a linha ir de ponta a ponta', () => {
    expect(render('pt')).toMatch(
      /<div id="projetos-filtros" class="projects__band"><div class="page-container projects__bar"><form class="projects__filters"/,
    )
  })

  it('os dois formulários voltam à faixa de filtros pelo fragmento', () => {
    const actions = forms(render('pt')).map(
      ([, attributes]) => /action="([^"]*)"/.exec(attributes)?.[1],
    )
    expect(actions).toEqual(['/pt/projetos#projetos-filtros', '/pt/projetos#projetos-filtros'])
    const en = forms(render('en')).map(([, attributes]) => /action="([^"]*)"/.exec(attributes)?.[1])
    expect(en).toEqual(['/en/projetos#projetos-filtros', '/en/projetos#projetos-filtros'])
  })

  it('sem tema, o Todos fica ligado e todos os projetos aparecem', () => {
    const html = render('pt')
    const chips = tagsOf(filterForm(html)?.[2] ?? '', 'button')
    expect(chips[0]).toContain('aria-pressed="true"')
    for (const chip of chips.slice(1)) expect(chip).toContain('aria-pressed="false"')
    expect(listOf(html).match(/<li class="projects__row-item">/g)).toHaveLength(all.length)
  })

  it('com tema, só o chip dele fica ligado, a lista filtra e o contador acompanha', () => {
    const html = render('pt', { view: 'lista', theme: 'infra' })
    const chips = tagsOf(filterForm(html)?.[2] ?? '', 'button')
    expect(chips.filter((chip) => chip.includes('aria-pressed="true"'))).toEqual([
      expect.stringContaining('value="infra"'),
    ])
    expect(anchors(listOf(html)).map((item) => item.href)).toEqual([
      '/pt/projetos/infra-como-codigo',
      '/pt/projetos/pipelines-de-entrega',
    ])
    expect(visibleText(block(html, /<p class="projects__count">[\s\S]*?<\/p>/))).toBe('2 projetos')
  })

  it('na vista em lista, o filtro leva a vista num campo oculto, para não perdê-la', () => {
    expect(filterForm(render('pt'))?.[2]).not.toContain('name="vista"')
    expect(filterForm(render('pt', { view: 'lista', theme: null }))?.[2]).toContain(
      '<input type="hidden" name="vista" value="lista"/>',
    )
  })
})

describe('vista na URL, sem JavaScript', () => {
  const viewForm = (html: string) =>
    forms(html).find(([, , content]) => content.includes('ui-view-toggle'))

  it('é um formulário GET com rótulo "Vista" e um submit por vista', () => {
    const form = viewForm(render('pt'))
    expect(form?.[1]).toContain('class="projects__view"')
    expect(form?.[1]).toContain('method="get"')
    expect(form?.[2]).toMatch(/<span class="projects__label" aria-hidden="true">Vista<\/span>/)
    expect(form?.[2]).toContain('<fieldset aria-label="Vista" class="ui-view-toggle">')
    const [grid, list] = tagsOf(form?.[2] ?? '', 'button')
    expect(grid).toContain('name="vista"')
    expect(grid).toContain('value="grade"')
    expect(grid).toContain('aria-label="Ver em grade"')
    expect(list).toContain('value="lista"')
    expect(list).toContain('aria-label="Ver em lista"')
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
  const html = render('pt')
  const featured = featuredOf(html)

  it('o destaque é um artigo com o caso marcado, nomeado pelo título em h2', () => {
    expect(featured).toContain('aria-labelledby="project-plataforma-de-servicos-title"')
    expect(featured).toMatch(
      /<h2 id="project-plataforma-de-servicos-title" class="project-card__title">Plataforma de serviços<\/h2>/,
    )
    expect(html.match(/project-card--featured/g)).toHaveLength(1)
  })

  it('traz destaque e ano, contexto, decisão e resultado, as etiquetas e a chamada', () => {
    expect(spaced(featured)).toContain(
      'Destaque · [AAAA] Plataforma de serviços Fronteiras entre serviços sem contrato claro. Eventos entre serviços e um banco por serviço. [MÉTRICA] de impacto, medida depois da entrega. TypeScript Eventos Postgres Ler estudo de caso →',
    )
    const [cta] = anchors(featured)
    expect(cta.href).toBe('/pt/projetos/plataforma-de-servicos')
    expect(cta.attributes).toContain('class="ui-button ui-button--primary project-card__cta"')
    expect(cta.attributes).toContain('aria-describedby="project-plataforma-de-servicos-title"')
    expect(cta.text).toBe('Ler estudo de caso →')
  })

  it('a figura do caso tem moldura de tamanho reservado, texto alternativo e legenda', () => {
    expect(featured).toMatch(/<figure class="project-card__media">/)
    expect(featured).toContain(
      '<span class="project-card__art" role="img" aria-label="Diagrama de arquitetura do caso"></span>',
    )
    expect(featured).toMatch(
      /<figcaption class="project-card__caption">Figura 1 · visão geral<\/figcaption>/,
    )
  })

  it('o desenho animado fica num quadrado decorativo no canto da figura, e só no destaque', () => {
    expect(featured).toMatch(
      /<span class="project-card__wire" aria-hidden="true"><svg class="wireframe"/,
    )
    expect(html.match(/class="wireframe"/g)).toHaveLength(1)
  })

  it('os outros projetos são cartões que levam à página do caso, com ano, tipo, título, resumo e etiquetas', () => {
    const cards = anchors(gridOf(html))
    expect(cards.map((item) => item.href)).toEqual([
      '/pt/projetos/rede-de-maquinas',
      '/pt/projetos/pagamentos-e-cobranca',
      '/pt/projetos/infra-como-codigo',
      '/pt/projetos/pipelines-de-entrega',
      'https://github.com/paulocod',
    ])
    expect(cards[0].text).toBe(
      '[AAAA] · Caso Rede de máquinas conectadas Identidade, sincronização e atualização de dispositivos em campo. IoT AWS Edge',
    )
    for (const card of cards) {
      expect(card.attributes).toMatch(/aria-labelledby="project-[a-z-]+-title/)
      expect(card.attributes).toMatch(/aria-describedby="project-[a-z-]+-text"/)
      expect(card.attributes).toContain('data-cursor="view"')
    }
  })

  it('o open source é um cartão tracejado com link externo que abre em nova aba e avisa', () => {
    const open = anchors(gridOf(html)).find((item) =>
      item.attributes.includes('project-card--open'),
    )
    expect(open?.href).toBe('https://github.com/paulocod')
    expect(open?.attributes).toContain('target="_blank"')
    expect(open?.attributes).toContain('rel="noopener noreferrer"')
    expect(open?.attributes).toContain(
      'aria-labelledby="project-projeto-pessoal-title project-projeto-pessoal-newtab"',
    )
    expect(open?.text).toContain('[AAAA] · Open source')
    expect(open?.text).toContain('(abre em nova aba)')
  })

  it('cada título é um h2, sem pular nível', () => {
    expect(gridOf(html).match(/<h2 id="project-[a-z-]+-title"/g)).toHaveLength(all.length - 1)
    expect(html).not.toContain('<h3')
  })

  it('as etiquetas do destaque e da grade usam o Tag de src/ui, uma por etiqueta do modelo', () => {
    const tagCount = all.reduce((sum, project) => sum + project.tags.length, 0)
    const view = `${featured}${gridOf(html)}`
    expect(view.match(/<span class="ui-tag">/g)).toHaveLength(tagCount)
    expect(featured.match(/<span class="ui-tag">/g)).toHaveLength(all[0].tags.length)
    expect(html).not.toMatch(/class="[^"]*(?:project-card__tag|project-tag)[\s"]/)
  })

  it('a lista para o celular vem junto, sem destaque, e o CSS escolhe qual aparece', () => {
    const list = listOf(html)
    expect(list).toMatch(/^<ul class="projects__list projects__list--compact"/)
    expect(anchors(list)).toHaveLength(all.length)
  })

  it('o destaque com tema sem caso marcado é o primeiro caso do tema', () => {
    const infra = featuredOf(render('pt', { view: 'grade', theme: 'infra' }))
    expect(infra).toContain('aria-labelledby="project-infra-como-codigo-title"')
  })

  it('destaque sem visual não tem figura vazia: a moldura é decorativa, com o aviso do diagrama', () => {
    const infra = featuredOf(render('pt', { view: 'grade', theme: 'infra' }))
    expect(infra).not.toContain('<figure')
    expect(infra).not.toContain('role="img"')
    expect(infra).toMatch(
      /<div class="project-card__media" aria-hidden="true"><span class="project-card__caption">diagrama do caso em destaque<\/span><span class="project-card__wire"/,
    )
    expect(featuredOf(render('en', { view: 'grade', theme: 'infra' }))).toContain(
      'featured case diagram',
    )
  })
})

describe('vista em lista', () => {
  const html = render('pt', { view: 'lista', theme: null })
  const list = listOf(html)

  it('é só a lista nomeada, sem destaque, sem cartões e sem desenho', () => {
    expect(list).toMatch(/^<ul class="projects__list" aria-label="Lista de projetos">/)
    expect(html).not.toContain('projects__grid')
    expect(html).not.toContain('project-card--featured')
    expect(html).not.toContain('class="wireframe"')
    expect(html).not.toContain('<img')
  })

  it('cada linha leva ano, título em h2, etiquetas, tipo e a seta, numa linha fina', () => {
    const rows = anchors(list)
    expect(rows).toHaveLength(all.length)
    expect(rows[0].href).toBe('/pt/projetos/plataforma-de-servicos')
    expect(rows[0].attributes).toContain('class="project-row"')
    expect(rows[0].attributes).toContain(
      'aria-labelledby="project-row-plataforma-de-servicos-title"',
    )
    expect(rows[0].text).toBe(
      '[AAAA] · Caso Plataforma de serviços TypeScript · Eventos · Postgres ↗',
    )
    expect(list).toMatch(
      /<h2 id="project-row-plataforma-de-servicos-title" class="project-row__title">/,
    )
  })

  it('ano, tipo e etiquetas descrevem o link de cada linha', () => {
    for (const row of anchors(list)) {
      const slug = /aria-labelledby="project-row-([a-z-]+)-title/.exec(row.attributes)?.[1]
      expect(row.attributes).toContain(
        `aria-describedby="project-row-${slug}-meta project-row-${slug}-tags"`,
      )
    }
    expect(list).toMatch(
      /<span id="project-row-plataforma-de-servicos-meta" class="project-row__meta">/,
    )
    expect(list).toMatch(
      /<span id="project-row-plataforma-de-servicos-tags" class="project-row__tags">TypeScript · Eventos · Postgres<\/span>/,
    )
  })

  it('o open source abre em nova aba e avisa', () => {
    const open = anchors(list).find((item) => item.href.startsWith('https://'))
    expect(open?.attributes).toContain('target="_blank"')
    expect(open?.attributes).toContain(
      'aria-labelledby="project-row-projeto-pessoal-title project-row-projeto-pessoal-newtab"',
    )
    expect(open?.text).toContain('Open source')
    expect(open?.text).toContain('(abre em nova aba)')
  })
})

describe('contador', () => {
  it('mostra quantos projetos a lista tem', () => {
    expect(visibleText(block(render('pt'), /<p class="projects__count">[\s\S]*?<\/p>/))).toBe(
      `${all.length} projetos`,
    )
    expect(
      visibleText(
        block(
          render('en', { view: 'grade', theme: 'iot' }),
          /<p class="projects__count">[\s\S]*?<\/p>/,
        ),
      ),
    ).toBe('1 project')
  })
})

describe('bloco final', () => {
  const html = render('pt')

  it('pergunta "Tem um problema parecido?" num h2 e leva ao contato pelo ButtonLink', () => {
    expect(visibleText(block(html, /<h2 id="projects-cta-title"[\s\S]*?<\/h2>/))).toBe(
      'Tem um problema parecido?',
    )
    const buttons = anchors(html).filter((item) => item.attributes.includes('projects-cta__button'))
    expect(buttons).toHaveLength(1)
    expect(buttons[0].href).toBe('/pt/contato')
    expect(buttons[0].attributes).toContain('ui-button ui-button--primary projects-cta__button')
    expect(buttons[0].text).toBe('Escrever →')
  })
})

describe('página em inglês', () => {
  const html = render('en')

  it('traduz e usa rotas em /en', () => {
    const text = visibleText(html)
    expect(text).toContain('Projects')
    expect(text).toContain('Read case study →')
    expect(text).toContain('Have a similar problem?')
    expect(text).toContain('Services platform')
    expect(spaced(html)).toContain('Filter All Backend IoT Infra')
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

describe('botão Escrever do fim da página', () => {
  it('usa o mesmo botão magnético do "Ver projetos" da Home', () => {
    expect(render('pt')).toMatch(
      /<span class="magnetic"><span class="magnetic__inner"><a class="[^"]*projects-cta__button/,
    )
  })
})
