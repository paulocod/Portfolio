import type { Metadata } from 'next'
import AboutPage from '@/about/AboutPage'
import { localizedMetadata } from '@/i18n/localizedMetadata'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/sobre', { key: 'about' })

export default function Sobre() {
  return <AboutPage />
}
