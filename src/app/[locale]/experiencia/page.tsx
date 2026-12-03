import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import ExperiencePage from '@/experience/ExperiencePage'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import { requireLocale } from '@/i18n/requireLocale'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/experiencia', { key: 'experience' })

export default async function Experiencia({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(requireLocale((await params).locale))
  return <ExperiencePage />
}
