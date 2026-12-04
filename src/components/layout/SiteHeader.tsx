'use client'

import { usePathname } from 'next/navigation'
import { useLocale } from 'next-intl'
import { isLocale, routing } from '../../lib/i18n/routing'
import { SiteHeaderView } from './SiteHeaderView'

const SiteHeader = () => {
  const pathname = usePathname()
  const current = useLocale()
  const locale = isLocale(current) ? current : routing.defaultLocale

  return <SiteHeaderView locale={locale} pathname={pathname} />
}

export default SiteHeader
