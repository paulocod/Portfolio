import { getRequestConfig } from 'next-intl/server'
import { en, type Messages, pt } from '../../messages'
import { isLocale, type Locale, routing } from './routing'

const messages: Record<Locale, Messages> = { en, pt }

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = isLocale(requested) ? requested : routing.defaultLocale

  return {
    locale,
    messages: messages[locale],
    timeZone: 'America/Sao_Paulo',
  }
})
