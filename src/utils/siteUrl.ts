type SiteEnv = { NEXT_PUBLIC_SITE_URL?: string; VERCEL?: string }

const LOCAL = 'http://localhost:3000'

export const resolveSiteUrl = (env: SiteEnv): string => {
  const value = env.NEXT_PUBLIC_SITE_URL?.trim()
  if (value) return value
  if (env.VERCEL)
    throw new Error(
      'NEXT_PUBLIC_SITE_URL está vazia na Vercel: defina a URL pública do site nas variáveis do projeto',
    )
  return LOCAL
}

export const siteUrl = resolveSiteUrl({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL: process.env.VERCEL,
})
