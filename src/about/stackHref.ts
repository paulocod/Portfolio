import { isCaseSlug } from '../case/caseData'
import { getStackUsage } from '../content/usage'
import type { Locale } from '../i18n/routing'
import { localizedHref } from '../layout/nav'

const path = (locale: Locale, id: string): string => {
  const { projects } = getStackUsage(locale, id)
  const [first] = projects
  if (!first) return '/projetos'
  if (projects.length === 1 && isCaseSlug(first.slug)) return `/projetos/${first.slug}`
  const themes = new Set(projects.map((project) => project.theme))
  return themes.size === 1 ? `/projetos?tema=${first.theme}` : '/projetos'
}

export const stackHref = (locale: Locale, id: string): string =>
  localizedHref(locale, path(locale, id))
