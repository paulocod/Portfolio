type SiteEnv = {
  NEXT_PUBLIC_SITE_URL?: string
  VERCEL_ENV?: string
  VERCEL_URL?: string
  VERCEL_PROJECT_PRODUCTION_URL?: string
}

export const PRODUCTION_URL = 'https://paulocampos.dev.br'

const LOCAL = 'http://localhost:3000'

const https = (host?: string): string | undefined => {
  const value = host?.trim()
  return value ? `https://${value}` : undefined
}

export const resolveSiteUrl = (env: SiteEnv): string => {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return explicit
  if (env.VERCEL_ENV === 'production')
    return https(env.VERCEL_PROJECT_PRODUCTION_URL) ?? PRODUCTION_URL
  if (env.VERCEL_ENV) return https(env.VERCEL_URL) ?? LOCAL
  return LOCAL
}

export const siteUrl = resolveSiteUrl({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_URL: process.env.VERCEL_URL,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
})
