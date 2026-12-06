import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { createTranslator } from 'next-intl'
import { JOURNAL_PAGE_SEGMENT } from '@/lib/i18n/knownRoutes'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import type { Locale } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/utils/siteUrl'
import { messages } from '@/messages'
import { filterPosts, type JournalQuery, journalHref } from './journalQuery'
import { pageCount, paginate, paginationLinks, parsePage } from './pagination'
import type { PostSummary } from './posts'

export type ResolvedPage = { page: number; pages: number }

export const resolveJournalPage = (
  posts: readonly PostSummary[],
  locale: Locale,
  rawPage: string,
  query: JournalQuery,
): ResolvedPage => {
  const page = parsePage(rawPage)
  if (page === null) notFound()
  if (page === 1) permanentRedirect(journalHref(locale, query))
  const slice = paginate(filterPosts(posts, query, locale), page)
  if (slice === null) notFound()
  return { page: slice.page, pages: slice.pages }
}

export const journalPageCount = (
  posts: readonly PostSummary[],
  locale: Locale,
  query: JournalQuery,
): number => pageCount(filterPosts(posts, query, locale).length)

export const journalPageMetadata = async (
  locale: Locale,
  { page, pages }: ResolvedPage,
): Promise<Metadata> => {
  const path = page > 1 ? `/journal/${JOURNAL_PAGE_SEGMENT}/${page}` : '/journal'
  const base = await localizedMetadata(Promise.resolve({ locale }), path, { key: 'journal' })
  const links = paginationLinks(siteUrl, locale, page, pages)
  const hasLinks = links.previous !== undefined || links.next !== undefined
  const suffix = createTranslator({
    locale,
    messages: messages[locale],
    namespace: 'Journal.Pagination',
  })('TitleSuffix', { page })
  return {
    ...base,
    ...(page > 1 && { title: `${String(base.title)} · ${suffix}` }),
    ...(hasLinks && { pagination: links }),
  }
}
