import Link from 'next/link'
import { useTranslations } from 'next-intl'
import MotionToggle from '@/components/layout/header/MotionToggle'
import ThemeToggle from '@/components/layout/header/ThemeToggle'
import { ctaItem, homeItem, isActive, localizedHref, mainItems } from '@/components/layout/nav'
import { focusRing } from '@/components/ui/styles'
import type { Locale } from '@/lib/i18n/routing'
import { LanguageSwitch } from './LanguageSwitch'

const LINK = `relative inline-flex items-center font-mono text-[0.75rem] tracking-label whitespace-nowrap text-text uppercase no-underline hover:text-accent-text pointer-coarse:min-h-[44px] pointer-coarse:min-w-[44px] aria-[current=page]:font-bold aria-[current=page]:text-accent-text aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:top-[calc(50%+0.5lh)] aria-[current=page]:after:h-(--bw) aria-[current=page]:after:bg-accent aria-[current=page]:after:content-[''] ${focusRing}`

const CTA = `inline-flex items-center gap-2 bg-accent px-3 py-2 font-mono text-[0.75rem] font-bold tracking-label whitespace-nowrap text-on-accent uppercase no-underline pointer-coarse:min-h-[44px] pointer-coarse:min-w-[44px] aria-[current=page]:underline aria-[current=page]:decoration-(length:--bw) aria-[current=page]:underline-offset-(--spacing-1) ${focusRing}`

type PrimaryNavProps = {
  locale: Locale
  pathname: string
}

export const PrimaryNav = ({ locale, pathname }: PrimaryNavProps) => {
  const t = useTranslations('Layout')
  const current = (href: string) => (isActive(pathname, href) ? 'page' : undefined)

  return (
    <nav
      aria-label={t('NavLabel')}
      className="flex items-center gap-3 font-mono text-[0.75rem] tracking-label uppercase desktop:gap-5 max-laptop:hidden"
    >
      {[homeItem, ...mainItems].map((item) => (
        <Link
          key={item.key}
          className={LINK}
          prefetch={false}
          href={localizedHref(locale, item.href)}
          aria-current={current(item.href)}
        >
          {t(`Nav.${item.key}`)}
        </Link>
      ))}
      <LanguageSwitch locale={locale} pathname={pathname} />
      <span className="flex items-center gap-2">
        <ThemeToggle />
        <MotionToggle />
      </span>
      <Link
        className={CTA}
        data-variant="cta"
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
