import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { Locale } from '../i18n/routing'
import MagneticButton from '../motion/MagneticButton'
import { ctaItem, isActive, localizedHref, mainItems } from './nav'

interface PrimaryNavProps {
  locale: Locale
  pathname: string
}

export const PrimaryNav = ({ locale, pathname }: PrimaryNavProps) => {
  const t = useTranslations('Layout')
  const current = (href: string) => (isActive(pathname, href) ? 'page' : undefined)

  return (
    <nav aria-label={t('NavLabel')} className="site-nav">
      {mainItems.map((item) => (
        <Link
          key={item.key}
          className="site-nav__link"
          prefetch={false}
          href={localizedHref(locale, item.href)}
          aria-current={current(item.href)}
        >
          <span className="site-nav__number">{item.number}</span> {t(`Nav.${item.key}`)}
        </Link>
      ))}
      <MagneticButton>
        <Link
          className="site-cta"
          prefetch={false}
          href={localizedHref(locale, ctaItem.href)}
          aria-current={current(ctaItem.href)}
        >
          {`${ctaItem.number} ${t('Nav.contact')} `}
          <span aria-hidden="true">→</span>
        </Link>
      </MagneticButton>
    </nav>
  )
}
