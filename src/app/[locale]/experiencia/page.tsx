import type { Metadata } from 'next'
import ExperiencePage from '@/experience/ExperiencePage'
import { localizedMetadata } from '@/i18n/localizedMetadata'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/experiencia', { key: 'experience' })

export default function Experiencia() {
  return <ExperiencePage />
}
