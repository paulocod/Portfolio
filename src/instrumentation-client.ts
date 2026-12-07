import * as Sentry from '@sentry/nextjs'
import { sentryOptions } from '@/lib/observability/options'

if (sentryOptions.dsn) Sentry.init(sentryOptions)
