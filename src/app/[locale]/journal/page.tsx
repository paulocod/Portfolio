import type { Metadata } from 'next'
import { parseJournalQuery } from '@/features/journal/lib/journalQuery'
import { getPosts } from '@/features/journal/lib/posts'
import JournalPage from '@/features/journal/list/JournalPage'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { requireLocale } from '@/lib/i18n/requireLocale'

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
