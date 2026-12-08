import { describe, expect, it } from 'vitest'
import { getProjects } from '@/lib/content/projects'
import { filterProjects, PROJECT_THEMES, type ProjectsFilter } from '@/lib/content/projectsQuery'
import { STACK } from '@/lib/content/stack'
import { getStackUsage } from '@/lib/content/usage'
import { stackHref } from './stackHref'

describe('link de cada item da stack', () => {
  it('com um projeto só, leva à lista filtrada pelo tema dele, sem página de projeto', () => {
    expect(stackHref('pt', 'rabbitmq')).toBe('/pt/projetos?tema=backend')
    expect(stackHref('en', 'terraform')).toBe('/en/projetos?tema=backend')
  })

  it('com vários projetos do mesmo tema, leva à lista filtrada pelo tema', () => {
    expect(stackHref('pt', 'postgresql')).toBe('/pt/projetos?tema=backend')
    expect(stackHref('pt', 'github-actions')).toBe('/pt/projetos?tema=backend')
  })

  it('item só de projeto open source leva à lista filtrada por open source', () => {
    expect(stackHref('pt', 'rust')).toBe('/pt/projetos?tema=open-source')
  })

  it('item sem projeto leva à lista inteira', () => {
    expect(stackHref('pt', 'cobol')).toBe('/pt/projetos')
    expect(stackHref('en', 'cobol')).toBe('/en/projetos')
  })

  it('com projetos de temas diferentes, leva à lista inteira', () => {
    expect(stackHref('pt', 'typescript')).toBe('/pt/projetos')
  })

  it('todo item da stack tem um destino dentro de Projetos', () => {
    for (const item of STACK) expect(stackHref('pt', item.id), item.id).toMatch(/^\/pt\/projetos/)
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
})
