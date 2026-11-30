import { projects } from '../projects/projects'

export const CASE_SLUGS: readonly string[] = projects
  .filter((item) => item.kind === 'case')
  .map((item) => item.slug)

export const isCaseSlug = (value: string): boolean => CASE_SLUGS.includes(value)

export const adjacentCases = (slug: string) => {
  const index = CASE_SLUGS.indexOf(slug)
  const count = CASE_SLUGS.length
  return {
    previous: CASE_SLUGS[(index - 1 + count) % count],
    next: CASE_SLUGS[(index + 1) % count],
  }
}

export const SECTIONS = [
  { id: 'contexto', key: 'Context', collapsible: true },
  { id: 'arquitetura', key: 'Architecture', collapsible: true },
  { id: 'stack', key: 'Stack', collapsible: false },
  { id: 'decisoes', key: 'Decisions', collapsible: true },
  { id: 'trade-offs', key: 'Tradeoffs', collapsible: false },
  { id: 'desafios', key: 'Challenges', collapsible: true },
  { id: 'resultados', key: 'Results', collapsible: true },
  { id: 'links', key: 'Links', collapsible: false },
] as const
