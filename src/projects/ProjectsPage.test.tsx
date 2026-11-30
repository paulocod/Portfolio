import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import ProjectsPage from './ProjectsPage'
import { projects } from './projects'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ProjectsPage />
    </NextIntlClientProvider>,
  )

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

describe('página de projetos em inglês', () => {
  const html = render('en')

  it('traduz e usa rotas em /en', () => {
    const text = visibleText(html)
    expect(text).toContain('Projects')
    expect(text).toContain('06 projects · newest first')
    expect(text).toContain('Read case study →')
    expect(text).toContain('Have a similar problem?')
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
