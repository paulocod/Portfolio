import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import AiPolicyPage from '@/features/aipolicy/AiPolicyPage'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { requireLocale } from '@/lib/i18n/requireLocale'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/ai-policy', { key: 'aiPolicy' })

export default async function AiPolicy({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(requireLocale((await params).locale))
  return <AiPolicyPage />
}
