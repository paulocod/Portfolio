import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import CasePage from '../case/CasePage'
import { getProjects } from '../content/projects'
import { STACK } from '../content/stack'
import { getStackUsage } from '../content/usage'
import { visibleText } from '../layout/testHtml'
import { pt } from '../messages'
import { filterProjects, PROJECT_THEMES, type ProjectsFilter } from '../projects/projectsQuery'
import { stackHref } from './stackHref'

describe('link de cada item da stack', () => {
  it('com um estudo de caso só, leva direto ao caso', () => {
    expect(stackHref('pt', 'kafka')).toBe('/pt/projetos/plataforma-de-servicos')
    expect(stackHref('en', 'terraform')).toBe('/en/projetos/infra-como-codigo')
  })

  it('com vários projetos do mesmo tema, leva à lista filtrada pelo tema', () => {
    expect(stackHref('pt', 'typescript')).toBe('/pt/projetos?tema=backend')
    expect(stackHref('pt', 'github-actions')).toBe('/pt/projetos?tema=infra')
  })

  it('item só do projeto open source leva à lista inteira, porque Projetos não tem esse filtro', () => {
    expect(stackHref('pt', 'rust')).toBe('/pt/projetos')
  })

  it('com projetos de temas diferentes, leva à lista inteira', () => {
    expect(stackHref('pt', 'aws')).toBe('/pt/projetos')
  })

  it('todo item da stack é usado por pelo menos um projeto e tem link', () => {
    for (const item of STACK) {
      expect(getStackUsage('pt', item.id).projects.length, item.id).toBeGreaterThan(0)
      expect(stackHref('pt', item.id), item.id).toMatch(/^\/pt\/projetos/)
    }
  })

  it('para todo item, o destino mostra todos os projetos que usam o item', () => {
    const shown = (href: string): string[] => {
      const url = new URL(href, 'https://exemplo.test')
      const caseSlug = /^\/pt\/projetos\/([a-z0-9-]+)$/.exec(url.pathname)?.[1]
      if (caseSlug) return [caseSlug]
      expect(url.pathname).toBe('/pt/projetos')
      const theme = url.searchParams.get('tema')
      if (theme !== null) expect(PROJECT_THEMES).toContain(theme)
      return filterProjects(getProjects('pt'), theme as ProjectsFilter | null).map(
        (project) => project.slug,
      )
    }
    for (const item of STACK) {
      const destination = shown(stackHref('pt', item.id))
      for (const project of getStackUsage('pt', item.id).projects)
        expect(destination, `${item.id} → ${project.slug}`).toContain(project.slug)
    }
  })

  it('quando o destino é um caso, a página do caso lista o item', () => {
    const cases = STACK.map((item) => ({ item, href: stackHref('pt', item.id) })).filter(
      ({ href }) => /^\/pt\/projetos\/[a-z0-9-]+$/.test(href),
    )
    expect(cases.length).toBeGreaterThan(0)
    for (const { item, href } of cases) {
      const slug = href.split('/').pop() ?? ''
      const html = renderToString(
        <NextIntlClientProvider locale="pt" messages={pt}>
          <CasePage slug={slug} />
        </NextIntlClientProvider>,
      )
      const facts = /<dl class="case-facts">([\s\S]*?)<\/dl>/.exec(html)?.[1] ?? ''
      const stack = /<dt[^>]*>Stack<\/dt><dd[^>]*>([\s\S]*?)<\/dd>/.exec(facts)?.[1] ?? ''
      expect(visibleText(stack).split(' · '), `${item.id} → ${slug}`).toContain(item.name)
    }
  })

  it.todo(
    'quando o destino é a lista (/projetos), o destino cita o item: só vale para casos até os cartões de /projetos (#158) lerem a stack de getProject(...).stack em vez das tags de Projects.json',
  )
})
