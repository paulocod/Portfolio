import type { Metadata } from 'next'
import ContactPage from '@/contact/ContactPage'
import { localizedMetadata } from '@/i18n/localizedMetadata'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/contato', { key: 'contact' })

export default function Contato() {
  return <ContactPage />
}
