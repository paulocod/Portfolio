type SiteEnv = {
  NEXT_PUBLIC_SITE_URL?: string
  VERCEL_ENV?: string
  VERCEL_URL?: string
}

export const PRODUCTION_URL = 'https://paulocampos.dev.br'

const LOCAL = 'http://localhost:3000'

const withoutTrailingSlash = (url: string): string => url.replace(/\/+$/, '')

const deployUrl = (host?: string): string | undefined => {
  const value = host?.trim()
  if (!value) return undefined
  return `${value.startsWith('localhost') ? 'http' : 'https'}://${value}`
}

const pick = (env: SiteEnv): string => {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return explicit
  if (env.VERCEL_ENV === 'production') return PRODUCTION_URL
  if (env.VERCEL_ENV) return deployUrl(env.VERCEL_URL) ?? LOCAL
  return LOCAL
}

export const resolveSiteUrl = (env: SiteEnv): string => withoutTrailingSlash(pick(env))

export const siteUrl = resolveSiteUrl({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_URL: process.env.VERCEL_URL,
})
