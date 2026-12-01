import { type Locale, routing } from './routing'

export const HREFLANG: Readonly<Record<Locale, string>> = { pt: 'pt-BR', en: 'en' }

export interface Alternates {
  canonical: string
  languages: Record<string, string>
}

export const localizedUrl = (siteUrl: string, locale: Locale, path = ''): string => {
  const base = siteUrl.replace(/\/+$/, '')
  const suffix = path.replace(/^\/*/, '/').replace(/\/+$/, '')
  return `${base}/${locale}${suffix === '/' ? '' : suffix}`
}

export const buildAlternates = (siteUrl: string, locale: Locale, path = ''): Alternates => {
  const urlFor = (target: Locale) => localizedUrl(siteUrl, target, path)

  return {
    canonical: urlFor(locale),
    languages: {
      ...Object.fromEntries(routing.locales.map((item) => [HREFLANG[item], urlFor(item)])),
      'x-default': urlFor(routing.defaultLocale),
    },
  }
}
