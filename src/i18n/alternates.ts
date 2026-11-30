import { type Locale, routing } from './routing'

export interface Alternates {
  canonical: string
  languages: Record<string, string>
}

export const buildAlternates = (siteUrl: string, locale: Locale, path = ''): Alternates => {
  const base = siteUrl.replace(/\/+$/, '')
  const suffix = path.replace(/^\/*/, '/').replace(/\/+$/, '')
  const urlFor = (target: Locale) => `${base}/${target}${suffix === '/' ? '' : suffix}`

  return {
    canonical: urlFor(locale),
    languages: {
      ...Object.fromEntries(routing.locales.map((item) => [item, urlFor(item)])),
      'x-default': urlFor(routing.defaultLocale),
    },
  }
}
