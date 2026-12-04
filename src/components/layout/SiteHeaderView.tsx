import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { Locale } from '../../lib/i18n/routing'
import { MobileMenu } from './MobileMenu'
import { PrimaryNav } from './PrimaryNav'

type SiteHeaderViewProps = {
  locale: Locale
  pathname: string
}

export const SiteHeaderView = ({ locale, pathname }: SiteHeaderViewProps) => {
  const t = useTranslations('Layout')

  return (
    <header className="site-header">
      <div className="page-container site-header__bar">
        <Link className="site-logo" href={`/${locale}`}>
          <span className="site-logo__mark" aria-hidden="true" />
          {t('Home')}
        </Link>
        <PrimaryNav locale={locale} pathname={pathname} />
        <MobileMenu locale={locale} pathname={pathname} />
      </div>
    </header>
  )
}
