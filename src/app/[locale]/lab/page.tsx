import type { Metadata } from 'next'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import LabPage from '@/lab/LabPage'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/lab', { key: 'lab' })

export default function LabRoute() {
  return <LabPage />
}
