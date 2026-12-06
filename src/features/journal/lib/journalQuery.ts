import { localizedHref } from '@/components/layout/nav'
import type { PostType } from '@/lib/content/journalPost'
import { isSubject, subjectLabel } from '@/lib/content/journalSubjects'
import { JOURNAL_PAGE_SEGMENT } from '@/lib/i18n/knownRoutes'
import type { Locale } from '@/lib/i18n/routing'
import type { PostSummary } from './posts'

export const JOURNAL_TYPES = ['artigo', 'video'] as const

export type JournalType = (typeof JOURNAL_TYPES)[number]

export const TYPE_OF: Record<JournalType, PostType> = { artigo: 'article', video: 'video' }

export const JOURNAL_VIEWS = ['grade', 'lista'] as const

export type JournalView = (typeof JOURNAL_VIEWS)[number]

export type JournalQuery = {
  view: JournalView
  type: JournalType | null
  subject: string | null
  q: string
}

export const QUERY_MAX = 80

type SearchParams = Record<string, string | string[] | undefined>

const last = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[value.length - 1] : value

const pick = <T extends string>(value: string | undefined, options: readonly T[]): T | null =>
  value !== undefined && (options as readonly string[]).includes(value) ? (value as T) : null

export const parseJournalQuery = (params: SearchParams): JournalQuery => {
  const subject = last(params.assunto)
  return {
    view: pick(last(params.vista), JOURNAL_VIEWS) ?? 'grade',
    type: pick(last(params.tipo), JOURNAL_TYPES),
    subject: isSubject(subject) ? subject : null,
    q: (last(params.q) ?? '').trim().slice(0, QUERY_MAX),
  }
}

export const journalHref = (locale: string, query: JournalQuery, page = 1): string => {
  const params = new URLSearchParams()
  if (query.type) params.set('tipo', query.type)
  if (query.subject) params.set('assunto', query.subject)
  if (query.q) params.set('q', query.q)
  if (query.view !== 'grade') params.set('vista', query.view)
  const search = params.toString()
  const path = page > 1 ? `/journal/${JOURNAL_PAGE_SEGMENT}/${page}` : '/journal'
  return `${localizedHref(locale, path)}${search ? `?${search}` : ''}`
}

const fold = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export const filterPosts = <T extends PostSummary>(
  posts: readonly T[],
  query: JournalQuery,
  locale: Locale,
): T[] => {
  const needle = fold(query.q)
  return posts.filter(
    (post) =>
      (query.type === null || post.type === TYPE_OF[query.type]) &&
      (query.subject === null || post.subject === query.subject) &&
      (needle === '' ||
        fold(`${post.title} ${post.summary} ${subjectLabel(post.subject, locale)}`).includes(
          needle,
        )),
  )
}
