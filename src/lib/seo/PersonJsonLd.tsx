import { useLocale } from 'next-intl'
import { isLocale, routing } from '@/lib/i18n/routing'
import JsonLd, { personJsonLd } from './jsonLd'

const PersonJsonLd = () => {
  const raw = useLocale()
  return <JsonLd data={personJsonLd(isLocale(raw) ? raw : routing.defaultLocale)} />
}

export default PersonJsonLd
