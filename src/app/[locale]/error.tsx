'use client'

import { captureException } from '@sentry/nextjs'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect } from 'react'
import ErrorScreen from '@/components/layout/ErrorScreen'

type Props = {
  error: unknown
  retry: () => void
}

export default function LocaleError({ error, retry }: Props) {
  const t = useTranslations('Error')
  const locale = useLocale()

  useEffect(() => {
    captureException(error)
  }, [error])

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
