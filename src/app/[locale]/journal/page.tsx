import type { Metadata } from 'next'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import { requireLocale } from '@/i18n/requireLocale'
import JournalPage from '@/journal/JournalPage'
import { parseJournalQuery } from '@/journal/journalQuery'
import { getPosts } from '@/journal/posts'

type Params = Promise<{ locale: string }>

export const generateMetadata = ({ params }: { params: Params }): Promise<Metadata> =>
  localizedMetadata(params, '/journal', { key: 'journal' })

export default async function Journal({
  params,
  searchParams,
}: {
  params: Params
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const locale = requireLocale((await params).locale)
  return <JournalPage query={parseJournalQuery(await searchParams)} posts={getPosts(locale)} />
}
