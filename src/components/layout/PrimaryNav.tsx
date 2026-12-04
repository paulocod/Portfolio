import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { Locale } from '../../lib/i18n/routing'
import MotionToggle from '../../lib/motion/MotionToggle'
import ThemeToggle from '../../lib/theme/ThemeToggle'
import { LanguageSwitch } from './LanguageSwitch'
import { ctaItem, homeItem, isActive, localizedHref, mainItems } from './nav'

type PrimaryNavProps = {
  locale: Locale
  pathname: string
}

export const PrimaryNav = ({ locale, pathname }: PrimaryNavProps) => {
  const t = useTranslations('Layout')
  const current = (href: string) => (isActive(pathname, href) ? 'page' : undefined)

  return (
    <nav aria-label={t('NavLabel')} className="site-nav">
      {[homeItem, ...mainItems].map((item) => (
        <Link
          key={item.key}
          className="site-nav__link"
          prefetch={false}
          href={localizedHref(locale, item.href)}
          aria-current={current(item.href)}
        >
          {t(`Nav.${item.key}`)}
        </Link>
      ))}
      <LanguageSwitch locale={locale} pathname={pathname} />
      <span className="site-header__tools">
        <ThemeToggle />
        <MotionToggle />
      </span>
      <Link
        className="site-cta"
        prefetch={false}
        href={localizedHref(locale, ctaItem.href)}
        aria-current={current(ctaItem.href)}
      >
        {`${t('Nav.contact')} `}
        <span aria-hidden="true">→</span>
      </Link>
    </nav>
  )
}
