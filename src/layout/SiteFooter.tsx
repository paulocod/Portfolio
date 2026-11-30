import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { Locale } from '../i18n/routing'
import { getResumePath } from '../utils/helpers'
import { footerLinks } from './footerLinks'
import { localizedHref, navItems } from './nav'

interface SiteFooterProps {
  locale: Locale
}

const SiteFooter = ({ locale }: SiteFooterProps) => {
  const t = useTranslations('Layout')
  const f = useTranslations('Layout.Footer')

  const external = [
    { label: 'E-mail', href: footerLinks.email, newTab: false },
    { label: 'LinkedIn', href: footerLinks.linkedin, newTab: true },
    { label: 'GitHub', href: footerLinks.github, newTab: true },
  ]

  return (
    <footer className="site-footer">
      <div className="site-footer__rule" />
      <div className="page-container site-footer__main">
        <div className="site-footer__brand">
          <div className="site-footer__name">
            <span className="site-logo__mark" aria-hidden="true" />
            {t('Home')}
          </div>
          <p className="site-footer__tagline">{f('Tagline')}</p>
          <p className="site-footer__meta">{f('Sheet')}</p>
        </div>

        <nav className="site-footer__column" aria-label={f('Label')}>
          <h2 className="site-footer__heading">{f('Navigate')}</h2>
          <ul className="site-footer__list">
            <li>
              <Link className="site-footer__link" href={`/${locale}`}>
                01 {f('Home')}
              </Link>
            </li>
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  className="site-footer__link"
                  href={localizedHref(locale, item.href)}
                  prefetch={false}
                >
                  {item.number} {t(`Nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__column">
          <h2 className="site-footer__heading">{f('Elsewhere')}</h2>
          <ul className="site-footer__list">
            {external.map((item) => (
              <li key={item.label}>
                <a
                  className="site-footer__link"
                  href={item.href}
                  {...(item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {item.label} <span aria-hidden="true">↗</span>
                  {item.newTab ? <span className="visually-hidden"> {t('NewTab')}</span> : null}
                </a>
              </li>
            ))}
          </ul>
          <h2 className="site-footer__heading">{f('Resume')}</h2>
          <ul className="site-footer__list">
            <li>
              <a
                className="site-footer__link"
                hrefLang="pt"
                href={`/files/${getResumePath('pt')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {f('ResumePt')} <span aria-hidden="true">↓</span>
                <span className="visually-hidden"> {t('NewTab')}</span>
              </a>
            </li>
            <li>
              <a
                className="site-footer__link"
                hrefLang="en"
                lang="en"
                href={`/files/${getResumePath('en')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {f('ResumeEn')} <span aria-hidden="true">↓</span>
                <span className="visually-hidden"> {t('NewTab')}</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="site-footer__mark">
          <span className="site-footer__jp" lang="ja" aria-hidden="true">
            作品集
          </span>
          <svg className="site-footer__sun" viewBox="0 0 120 120" aria-hidden="true">
            <circle className="site-footer__sun-disc" cx="60" cy="60" r="56" />
            <rect className="site-footer__sun-base" x="30" y="86" width="60" height="10" />
          </svg>
        </div>
      </div>
      <div className="site-footer__bottom">
        <div className="page-container site-footer__bottom-inner">
          <span>{f('Rights')}</span>
          <span>{f('Bilingual')}</span>
          <span className="site-footer__note">{f('ThemeNote')}</span>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
