import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { localizedHref, navItems } from '@/components/layout/nav'
import { focusRing } from '@/components/ui/styles'
import { umamiEvent } from '@/lib/analytics/umami'
import { getResumePath } from '@/lib/content/resume'
import type { Locale } from '@/lib/i18n/routing'
import { footerLinks } from './footerLinks'

const LINK = `inline-flex items-center gap-1 font-mono text-sm wrap-anywhere text-text no-underline hover:text-accent-text pointer-coarse:min-h-[44px] pointer-coarse:min-w-[44px] ${focusRing}`

const HEADING = 'm-0 font-mono text-caption font-normal tracking-label text-accent-text uppercase'

type SiteFooterProps = {
  locale: Locale
}

const SiteFooter = ({ locale }: SiteFooterProps) => {
  const t = useTranslations('Layout')
  const f = useTranslations('Footer')

  const [mailbox, domain] = footerLinks.email.replace(/^mailto:/, '').split('@')
  const external = [
    {
      label: (
        <span className="min-w-0 wrap-anywhere">
          {`${mailbox}@`}
          <wbr />
          {domain}
        </span>
      ),
      href: footerLinks.email,
      newTab: false,
      rede: 'email',
    },
    { label: 'LinkedIn', href: footerLinks.linkedin, newTab: true, rede: 'linkedin' },
    { label: 'GitHub', href: footerLinks.github, newTab: true, rede: 'github' },
  ]

  return (
    <footer className="bg-bg font-body text-text">
      <div className="h-[6px] border-t-bw border-b-bw border-solid border-border" />
      <div className="page-container grid grid-cols-[repeat(2,minmax(0,1fr))] gap-4 pt-5 pb-4 laptop:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] laptop:gap-x-5 laptop:pt-6 laptop:pb-5">
        <div className="flex flex-col gap-3 max-laptop:col-span-full">
          <div className="flex items-center gap-3 font-display text-[1.625rem] font-bold tracking-display-l uppercase">
            <span
              className="block size-[20px] shrink-0 rounded-full bg-accent"
              aria-hidden="true"
            />
            {t('Home')}
          </div>
          <p className="m-0 max-w-[300px] text-sm leading-body-l text-text-2">{f('Tagline')}</p>
          <p className="m-0 font-mono text-caption font-normal tracking-label text-text-2 uppercase">
            {f('Sheet')}
          </p>
        </div>

        <nav className="flex flex-col gap-2" aria-label={f('Label')}>
          <h2 className={HEADING}>{f('Navigate')}</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            <li>
              <Link className={LINK} href={`/${locale}`}>
                {t('Nav.home')}
              </Link>
            </li>
            {navItems.map((item) => (
              <li key={item.key}>
                <Link className={LINK} href={localizedHref(locale, item.href)} prefetch={false}>
                  {t(`Nav.${item.key}`)}
                </Link>
              </li>
            ))}
            <li>
              <Link className={LINK} href={localizedHref(locale, '/ai-policy')} prefetch={false}>
                {f('AiPolicy')}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex flex-col gap-2">
          <h2 className={HEADING}>{f('Elsewhere')}</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {external.map((item) => (
              <li key={item.href}>
                <a
                  className={LINK}
                  href={item.href}
                  {...(item.newTab ? { target: '_blank', rel: 'me noopener noreferrer' } : {})}
                  {...umamiEvent('contact-link', { rede: item.rede })}
                >
                  {item.label} <span aria-hidden="true">↗</span>
                  {item.newTab ? <span className="visually-hidden"> {t('NewTab')}</span> : null}
                </a>
              </li>
            ))}
          </ul>
          <h2 className={`${HEADING} pt-2`}>{f('Resume')}</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            <li>
              <a
                className={LINK}
                hrefLang={locale}
                href={`/files/${getResumePath(locale)}`}
                target="_blank"
                rel="noopener noreferrer"
                {...umamiEvent('resume-download', { idioma: locale })}
              >
                {f('ResumeFile')} <span aria-hidden="true">↓</span>
                <span className="visually-hidden"> {t('NewTab')}</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="flex items-start justify-end gap-4 max-laptop:col-span-full max-laptop:items-end max-laptop:justify-between">
          <span
            className="text-[2.25rem] leading-none font-bold tracking-[0.1em] [writing-mode:vertical-rl] max-laptop:text-[1.875rem]"
            lang="ja"
            aria-hidden="true"
          >
            作品集
          </span>
          <svg
            className="size-[120px] shrink-0 max-laptop:size-[96px]"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <circle className="fill-accent" cx="60" cy="60" r="56" />
            <rect className="fill-bg" x="30" y="86" width="60" height="10" />
          </svg>
        </div>
      </div>
      <div className="border-t-[1px] border-solid border-divider">
        <div className="page-container flex min-h-[56px] items-center justify-between gap-x-4 gap-y-2 pe-[60px] font-mono text-caption tracking-button text-text-2 uppercase max-laptop:flex-col max-laptop:items-start max-laptop:justify-between max-laptop:py-3">
          <span>{f('Rights')}</span>
          <Link
            className={LINK}
            href={localizedHref(locale, '/ai-policy#licenca')}
            prefetch={false}
          >
            {f('License')}
          </Link>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
