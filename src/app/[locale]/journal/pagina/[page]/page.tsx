import type { Metadata } from 'next'
import { parseJournalQuery } from '@/features/journal/lib/journalQuery'
import { journalPageMetadata, resolveJournalPage } from '@/features/journal/lib/pageEntry'
import { getPosts } from '@/features/journal/lib/posts'
import JournalPage from '@/features/journal/list/JournalPage'
import { requireLocale } from '@/lib/i18n/requireLocale'

type Props = {
  params: Promise<{ locale: string; page: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const resolve = async ({ params, searchParams }: Props) => {
  const { locale: rawLocale, page } = await params
  const locale = requireLocale(rawLocale)
  const query = parseJournalQuery(await searchParams)
  const posts = getPosts(locale)
  return { locale, query, posts, resolved: resolveJournalPage(posts, locale, page, query) }
}

export const generateMetadata = async (props: Props): Promise<Metadata> => {
  const { locale, resolved } = await resolve(props)
  return journalPageMetadata(locale, resolved)
}

export default async function JournalPaged(props: Props) {
  const { query, posts, resolved } = await resolve(props)
  return <JournalPage query={query} posts={posts} page={resolved.page} />
}
