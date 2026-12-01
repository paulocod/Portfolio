import { isCaseSlug } from '../content/projects'
import { isLocale, routing } from './routing'

export const NOT_FOUND_SEGMENT = 'nao-encontrada'

const topLevel = new Set(['sobre', 'projetos', 'experiencia', 'lab', 'journal', 'contato'])

const exists = (rest: string[]): boolean => {
  if (rest.length === 0) return true
  const [section, child, ...extra] = rest
  if (section === NOT_FOUND_SEGMENT) return false
  if (!topLevel.has(section)) return false
  if (child === undefined) return true
  return section === 'projetos' && extra.length === 0 && isCaseSlug(child)
}

export const notFoundTarget = (pathname: string): string | null => {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return null
  const [first, ...rest] = segments
  if (!isLocale(first)) return `/${routing.defaultLocale}/${NOT_FOUND_SEGMENT}`
  if (exists(rest)) return null
  return `/${first}/${NOT_FOUND_SEGMENT}`
}
