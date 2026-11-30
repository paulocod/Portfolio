import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { Locale } from '../i18n/routing'
import MotionToggle from '../motion/MotionToggle'
import ThemeToggle from '../theme/ThemeToggle'
import { LanguageSwitch } from './LanguageSwitch'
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
      <div className="site-header__top">
        <div className="page-container site-header__top-inner">
          <span>{t('Role')}</span>
          <div className="site-header__tools">
            <LanguageSwitch locale={locale} pathname={pathname} />
            <ThemeToggle />
            <MotionToggle />
          </div>
        </div>
      </div>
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
