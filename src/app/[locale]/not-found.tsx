import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { isLocale, routing } from '../../i18n/routing'
import { pageTitle } from '../../i18n/titles'
import NotFoundPage from '../../notfound/NotFoundPage'
import { rubikGlitch } from '../../notfound/rubik'

export const generateMetadata = async (): Promise<Metadata> => {
  const current = await getLocale()
  const locale = isLocale(current) ? current : routing.defaultLocale
  return { title: pageTitle(locale, { key: 'notFound' }) }
}

export default function NotFound() {
  return <NotFoundPage numeralClassName={rubikGlitch.className} />
}
