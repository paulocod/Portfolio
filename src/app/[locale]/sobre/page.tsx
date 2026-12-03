import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import AboutPage from '@/about/AboutPage'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import { requireLocale } from '@/i18n/requireLocale'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/sobre', { key: 'about' })

export default async function Sobre({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(requireLocale((await params).locale))
  return <AboutPage />
}
