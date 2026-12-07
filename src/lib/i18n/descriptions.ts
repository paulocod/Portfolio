import { createTranslator } from 'next-intl'
import { messages as catalogs } from '@/messages'
import type { Locale } from './routing'
import type { TitleSpec } from './titles'

export const pageDescription = (locale: Locale, spec: TitleSpec): string => {
  const descriptions = createTranslator({
    locale,
    messages: catalogs[locale],
    namespace: 'Seo.Descriptions',
  })
  if (spec.key === 'post') return descriptions('journal')
  return descriptions(spec.key)
}
