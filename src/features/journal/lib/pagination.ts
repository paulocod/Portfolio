import { localizedUrl } from '@/lib/i18n/alternates'
import { JOURNAL_PAGE_SEGMENT } from '@/lib/i18n/knownRoutes'
import type { Locale } from '@/lib/i18n/routing'

export const PAGE_SIZE = 20

export type PageSlice<T> = { items: T[]; page: number; pages: number }

export const parsePage = (raw: string): number | null => {
  if (!/^[1-9]\d*$/.test(raw)) return null
  const page = Number(raw)
  return Number.isSafeInteger(page) ? page : null
}

export const pageCount = (total: number, size = PAGE_SIZE): number =>
  Math.max(1, Math.ceil(total / size))

export const paginate = <T>(
  items: readonly T[],
  page: number,
  size = PAGE_SIZE,
): PageSlice<T> | null => {
  const pages = pageCount(items.length, size)
  if (!Number.isInteger(page) || page < 1 || page > pages) return null
  return { items: items.slice((page - 1) * size, page * size), page, pages }
}

const pageUrl = (siteUrl: string, locale: Locale, page: number) =>
  localizedUrl(siteUrl, locale, page > 1 ? `/journal/${JOURNAL_PAGE_SEGMENT}/${page}` : '/journal')

export const paginationLinks = (
  siteUrl: string,
  locale: Locale,
  page: number,
  pages: number,
): { previous?: string; next?: string } => ({
  ...(page > 1 && { previous: pageUrl(siteUrl, locale, page - 1) }),
  ...(page < pages && { next: pageUrl(siteUrl, locale, page + 1) }),
})
