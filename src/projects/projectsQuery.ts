import { type ProjectEntry, type ProjectTheme, projects } from './projects'

export const PROJECT_THEMES: readonly ProjectTheme[] = ['backend', 'infra', 'iot', 'open-source']

export const PROJECT_VIEWS = ['grade', 'lista'] as const

export type ProjectsView = (typeof PROJECT_VIEWS)[number]

export type ProjectsQuery = {
  view: ProjectsView
  theme: ProjectTheme | null
}

type SearchParams = Record<string, string | string[] | undefined>

const pick = <T extends string>(value: unknown, options: readonly T[]): T | null =>
  typeof value === 'string' && (options as readonly string[]).includes(value) ? (value as T) : null

export const parseProjectsQuery = (params: SearchParams): ProjectsQuery => ({
  view: pick(params.vista, PROJECT_VIEWS) ?? 'grade',
  theme: pick(params.tema, PROJECT_THEMES),
})

export type PositionedProject = {
  project: ProjectEntry
  position: number
}

export const filterProjects = (theme: ProjectTheme | null): PositionedProject[] =>
  projects
    .map((project, index) => ({ project, position: index + 1 }))
    .filter(({ project }) => theme === null || project.theme === theme)
