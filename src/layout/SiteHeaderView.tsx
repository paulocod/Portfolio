import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { Locale } from '../i18n/routing'
import { MobileMenu } from './MobileMenu'
import { pathWithoutLocale } from './nav'
import { PrimaryNav } from './PrimaryNav'

interface SiteHeaderViewProps {
  locale: Locale
  pathname: string
}

export const SiteHeaderView = ({ locale, pathname }: SiteHeaderViewProps) => {
  const t = useTranslations('Layout')
  const onHome = pathWithoutLocale(pathname) === '/'

  return (
    <header className="site-header">
      <div className="page-container site-header__bar">
        <Link className="site-logo" href={`/${locale}`} aria-current={onHome ? 'page' : undefined}>
          <span className="site-logo__mark" aria-hidden="true" />
          {t('Home')}
        </Link>
        <PrimaryNav locale={locale} pathname={pathname} />
        <MobileMenu locale={locale} pathname={pathname} />
      </div>
    </header>
  )
}
