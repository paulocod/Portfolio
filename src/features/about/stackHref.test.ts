import { describe, expect, it } from 'vitest'
import { getProjects } from '@/lib/content/projects'
import { filterProjects, PROJECT_THEMES, type ProjectsFilter } from '@/lib/content/projectsQuery'
import { STACK } from '@/lib/content/stack'
import { getStackUsage } from '@/lib/content/usage'
import { stackHref } from './stackHref'

describe('link de cada item da stack', () => {
  it('com um projeto só, leva à lista filtrada pelo tema dele, sem página de projeto', () => {
    expect(stackHref('pt', 'kafka')).toBe('/pt/projetos?tema=backend')
    expect(stackHref('en', 'terraform')).toBe('/en/projetos?tema=infra')
  })

  it('com vários projetos do mesmo tema, leva à lista filtrada pelo tema', () => {
    expect(stackHref('pt', 'typescript')).toBe('/pt/projetos?tema=backend')
    expect(stackHref('pt', 'github-actions')).toBe('/pt/projetos?tema=infra')
  })

  it('item só do projeto open source leva à lista inteira, porque Projetos não tem esse filtro', () => {
    expect(stackHref('pt', 'rust')).toBe('/pt/projetos')
  })

  it('item sem projeto leva à lista inteira', () => {
    expect(stackHref('pt', 'cobol')).toBe('/pt/projetos')
    expect(stackHref('en', 'cobol')).toBe('/en/projetos')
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
})
