'use client'

import { useLocale, useTranslations } from 'next-intl'
import ErrorScreen from '@/components/layout/ErrorScreen'

type Props = {
  error: unknown
  retry: () => void
}

export default function LocaleError({ retry }: Props) {
  const t = useTranslations('Error')
  const locale = useLocale()

  return (
    <ErrorScreen
      copy={{
        Eyebrow: t('Eyebrow'),
        Heading: t('Heading'),
        Description: t('Description'),
        Retry: t('Retry'),
        Home: t('Home'),
      }}
      homeHref={`/${locale}`}
      onRetry={retry}
    />
  )
}
