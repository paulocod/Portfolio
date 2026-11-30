import type { Metadata } from 'next'
import { buildAlternates } from '@/i18n/alternates'
import { requireLocale } from '@/i18n/requireLocale'
import { siteUrl } from '@/utils/siteUrl'
import HomeClient from '../../components/HomeClient'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const locale = requireLocale((await params).locale)
  return { alternates: buildAlternates(siteUrl, locale) }
}

export default function Home() {
  return <HomeClient />
}
