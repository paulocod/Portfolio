import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { siteLogo, siteLogoMark } from '@/components/ui/styles'
import type { Locale } from '@/lib/i18n/routing'
import { MobileMenu } from './MobileMenu'
import { PrimaryNav } from './PrimaryNav'

type SiteHeaderViewProps = {
  locale: Locale
  pathname: string
}

export const SiteHeaderView = ({ locale, pathname }: SiteHeaderViewProps) => {
  const t = useTranslations('Layout')

  return (
    <header className="border-b-bw border-solid border-divider bg-bg font-body text-text">
      <div className="page-container flex min-h-[62px] flex-wrap items-center justify-between gap-4 laptop:min-h-[68px]">
        <Link className={siteLogo} data-site-logo="header" href={`/${locale}`}>
          <span className={siteLogoMark} aria-hidden="true" />
          {t('Home')}
        </Link>
        <PrimaryNav locale={locale} pathname={pathname} />
        <MobileMenu locale={locale} pathname={pathname} />
      </div>
    </header>
  )
}
