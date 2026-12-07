import { isLocale, routing } from './routing'

export const NOT_FOUND_SEGMENT = 'nao-encontrada'

export const JOURNAL_FEED = 'feed.xml'

export const OG_IMAGE = 'opengraph-image'

export const MARKDOWN_SUFFIX = '.md'

export const MARKDOWN_SEGMENT = 'markdown'

export const JOURNAL_PAGE_SEGMENT = 'pagina'

let parsedSlugs: { raw: string; slugs: ReadonlySet<string> } | undefined

const journalSlugs = (): ReadonlySet<string> => {
  const raw = process.env.JOURNAL_SLUGS ?? ''
  if (parsedSlugs?.raw !== raw)
    parsedSlugs = { raw, slugs: new Set(raw.split(',').filter(Boolean)) }
  return parsedSlugs.slugs
}

const topLevel = new Set(['sobre', 'projetos', 'experiencia', 'journal', 'contato', 'ai-policy'])

const exists = (rest: string[]): boolean => {
  if (rest.length === 0) return true
  const [section, child, ...extra] = rest
  if (section === NOT_FOUND_SEGMENT) return false
  if (section === OG_IMAGE) return child === undefined
  if (!topLevel.has(section)) return false
  if (child === undefined) return true
  if (section === 'journal' && extra.length === 1 && extra[0] === OG_IMAGE)
    return journalSlugs().has(child)
  if (section === 'journal' && child === JOURNAL_PAGE_SEGMENT)
    return extra.length === 1 && /^[1-9]\d*$/.test(extra[0])
  if (extra.length > 0) return false
  if (section === 'journal')
    return (
      child === JOURNAL_FEED ||
      journalSlugs().has(child) ||
      (child.endsWith(MARKDOWN_SUFFIX) &&
        journalSlugs().has(child.slice(0, -MARKDOWN_SUFFIX.length)))
    )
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
