import type { Locale } from '../../lib/i18n/routing'

const TAGS: Record<Locale, string> = { pt: 'pt-BR', en: 'en-GB' }

export const formatPostDate = (iso: string, locale: Locale): string => {
  const parts = new Intl.DateTimeFormat(TAGS[locale], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(new Date(`${iso}T00:00:00Z`))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? ''
  const month = part('month').replace('.', '')
  return `${part('day')} ${locale === 'pt' ? month.toLowerCase() : month} ${part('year')}`
}
