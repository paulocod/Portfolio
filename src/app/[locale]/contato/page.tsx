import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import ContactPage from '@/features/contact/ContactPage'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { requireLocale } from '@/lib/i18n/requireLocale'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/contato', { key: 'contact' })

export default async function Contato({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(requireLocale((await params).locale))
  return <ContactPage />
}
