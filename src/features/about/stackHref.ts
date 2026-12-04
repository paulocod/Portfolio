import { localizedHref } from '../../components/layout/nav'
import { isCaseSlug } from '../../lib/content/projects'
import { getStackUsage } from '../../lib/content/usage'
import type { Locale } from '../../lib/i18n/routing'
import { PROJECT_THEMES, type ProjectsFilter } from '../../lib/projectsQuery/projectsQuery'

const path = (locale: Locale, id: string): string => {
  const { projects } = getStackUsage(locale, id)
  const [first] = projects
  if (!first) return '/projetos'
  if (projects.length === 1 && isCaseSlug(first.slug)) return `/projetos/${first.slug}`
  const themes = new Set(projects.map((project) => project.theme))
  const [theme] = themes
  const filterable = themes.size === 1 && PROJECT_THEMES.includes(theme as ProjectsFilter)
  return filterable ? `/projetos?tema=${theme}` : '/projetos'
}

export const stackHref = (locale: Locale, id: string): string =>
  localizedHref(locale, path(locale, id))
