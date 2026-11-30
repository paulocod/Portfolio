import { getRequestConfig } from 'next-intl/server'
import enMessages from '../messages/en.json'
import ptMessages from '../messages/pt.json'
import { isLocale, type Locale, routing } from './routing'

type Messages = typeof enMessages

const messages: Record<Locale, Messages> = {
  en: enMessages,
  pt: ptMessages,
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = isLocale(requested) ? requested : routing.defaultLocale

  return {
    locale,
    messages: messages[locale],
    timeZone: 'America/Sao_Paulo',
  }
})
