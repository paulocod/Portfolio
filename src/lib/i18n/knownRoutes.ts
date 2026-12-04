import { isCaseSlug } from '@/lib/content/projects'
import { isLocale, routing } from './routing'

export const NOT_FOUND_SEGMENT = 'nao-encontrada'

export const JOURNAL_FEED = 'feed.xml'

export const OG_IMAGE = 'opengraph-image'

const journalSlugs = (): string[] => (process.env.JOURNAL_SLUGS ?? '').split(',').filter(Boolean)

const topLevel = new Set(['sobre', 'projetos', 'experiencia', 'journal', 'contato'])

const exists = (rest: string[]): boolean => {
  if (rest.length === 0) return true
  const [section, child, ...extra] = rest
  if (section === NOT_FOUND_SEGMENT) return false
  if (section === OG_IMAGE) return child === undefined
  if (!topLevel.has(section)) return false
  if (child === undefined) return true
  if (section === 'journal' && extra.length === 1 && extra[0] === OG_IMAGE)
    return journalSlugs().includes(child)
  if (extra.length > 0) return false
  if (section === 'projetos') return isCaseSlug(child)
  if (section === 'journal') return child === JOURNAL_FEED || journalSlugs().includes(child)
  return false
}

export const notFoundTarget = (pathname: string): string | null => {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return null
  const [first, ...rest] = segments
  if (!isLocale(first)) return `/${routing.defaultLocale}/${NOT_FOUND_SEGMENT}`
  if (exists(rest)) return null
  return `/${first}/${NOT_FOUND_SEGMENT}`
}
