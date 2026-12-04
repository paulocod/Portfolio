import type { ProjectKind, ProjectTheme } from '../../lib/content/projects'

export const PROJECT_THEMES = ['backend', 'iot', 'infra'] as const satisfies readonly ProjectTheme[]

export type ProjectsFilter = (typeof PROJECT_THEMES)[number]

export const PROJECT_VIEWS = ['grade', 'lista'] as const

export type ProjectsView = (typeof PROJECT_VIEWS)[number]

export type ProjectsQuery = {
  view: ProjectsView
  theme: ProjectsFilter | null
}

type SearchParams = Record<string, string | string[] | undefined>

const pick = <T extends string>(value: unknown, options: readonly T[]): T | null =>
  typeof value === 'string' && (options as readonly string[]).includes(value) ? (value as T) : null

export const parseProjectsQuery = (params: SearchParams): ProjectsQuery => ({
  view: pick(params.vista, PROJECT_VIEWS) ?? 'grade',
  theme: pick(params.tema, PROJECT_THEMES),
})

export const filterProjects = <T extends { readonly theme: ProjectTheme }>(
  items: readonly T[],
  theme: ProjectsFilter | null,
): T[] => items.filter((item) => theme === null || item.theme === theme)

export const pickFeatured = <T extends { readonly kind: ProjectKind; readonly featured: boolean }>(
  items: readonly T[],
): T | undefined => {
  const cases = items.filter((item) => item.kind === 'case')
  return cases.find((item) => item.featured) ?? cases[0]
}
