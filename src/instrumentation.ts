import * as Sentry from '@sentry/nextjs'
import { sentryOptions } from '@/lib/observability/options'

export const register = () => {
  if (sentryOptions.dsn) Sentry.init(sentryOptions)
}

export const onRequestError = Sentry.captureRequestError
