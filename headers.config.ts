export const staticAssetPaths = ['/imgs/:path*']

export const staticAssetCache = 'public, max-age=86400, stale-while-revalidate=604800'

const sentryOrigin = (dsn: string | undefined): string[] => {
  if (!dsn) return []
  try {
    return [new URL(dsn).origin]
  } catch {
    return []
  }
}

export const cspDirectives = (
  env: string | undefined,
  sentryDsn?: string,
): [string, string[]][] => {
  const development = env === 'development'
  return [
    ['default-src', ["'self'"]],
    [
      'script-src',
      [
        "'self'",
        "'unsafe-inline'",
        ...(development ? ["'unsafe-eval'", 'https://va.vercel-scripts.com'] : []),
      ],
    ],
    ['style-src', ["'self'"]],
    ['style-src-elem', ["'self'"]],
    ['style-src-attr', ["'unsafe-inline'"]],
    ['img-src', ["'self'", 'data:']],
    ['font-src', ["'self'"]],
    ['connect-src', ["'self'", ...sentryOrigin(sentryDsn)]],
    ['media-src', ["'self'"]],
    ['frame-src', ['https://www.youtube-nocookie.com']],
    ['worker-src', ["'self'"]],
    ['manifest-src', ["'self'"]],
    ['object-src', ["'none'"]],
    ['base-uri', ["'self'"]],
    ['form-action', ["'self'"]],
    ['frame-ancestors', ["'none'"]],
  ]
}

export const buildCsp = (env: string | undefined, sentryDsn?: string) =>
  cspDirectives(env, sentryDsn)
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ')

export const csp = buildCsp(process.env.NODE_ENV, process.env.NEXT_PUBLIC_SENTRY_DSN)

export const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  {
    key: 'Permissions-Policy',
    value: [
      'camera=()',
      'microphone=()',
      'geolocation=()',
      'payment=()',
      'usb=()',
      'browsing-topics=()',
      'accelerometer=()',
      'gyroscope=()',
      'magnetometer=()',
    ].join(', '),
  },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Content-Security-Policy', value: csp },
]

export const headers = async () => [
  {
    source: '/(.*)',
    headers: securityHeaders,
  },
  ...staticAssetPaths.map((source) => ({
    source,
    headers: [{ key: 'Cache-Control', value: staticAssetCache }],
  })),
]
