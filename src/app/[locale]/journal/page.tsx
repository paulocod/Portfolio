import type { Metadata } from 'next'
import { parseJournalQuery } from '@/features/journal/lib/journalQuery'
import { journalPageCount, journalPageMetadata } from '@/features/journal/lib/pageEntry'
import { getPosts } from '@/features/journal/lib/posts'
import JournalPage from '@/features/journal/list/JournalPage'
import { requireLocale } from '@/lib/i18n/requireLocale'

type Params = Promise<{ locale: string }>

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export const generateMetadata = async ({
  params,
  searchParams,
}: {
  params: Params
  searchParams?: SearchParams
}): Promise<Metadata> => {
  const locale = requireLocale((await params).locale)
  const query = parseJournalQuery((await searchParams) ?? {})
  const pages = journalPageCount(getPosts(locale), locale, query)
  return journalPageMetadata(locale, { page: 1, pages })
}

export default async function Journal({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const locale = requireLocale((await params).locale)
  return <JournalPage query={parseJournalQuery(await searchParams)} posts={getPosts(locale)} />
}
