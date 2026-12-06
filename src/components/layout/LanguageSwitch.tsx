'use client'

import { useTranslations } from 'next-intl'
import type { MouseEvent } from 'react'
import { focusRing } from '@/components/ui/styles'
import type { Locale } from '@/lib/i18n/routing'
import { switchLocalePath } from '@/lib/i18n/switchLocale'
import { cn } from '@/lib/utils/cn'

const ORDER: Locale[] = ['pt', 'en']

const LABEL_KEY = { pt: 'LanguagePt', en: 'LanguageEn' } as const

type LanguageSwitchProps = {
  locale: Locale
  pathname: string
  className?: string
}

const isPlainClick = (event: MouseEvent<HTMLAnchorElement>): boolean =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

export const LanguageSwitch = ({ locale, pathname, className }: LanguageSwitchProps) => {
  const t = useTranslations('Layout')

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, target: Locale) => {
    if (!isPlainClick(event)) return
    event.preventDefault()
    if (target === locale) return
    window.location.assign(
      switchLocalePath(
        window.location.pathname,
        target,
        window.location.search,
        window.location.hash,
      ),
    )
  }

  return (
    <fieldset
      className={cn(
        'm-0 inline-flex min-w-0 items-center gap-1 border-0 p-0 font-mono text-[0.75rem] tracking-label uppercase',
        className,
      )}
      aria-label={t('Language')}
    >
      {ORDER.map((target) => (
        <a
          key={target}
          className={`inline-flex items-center justify-center p-1 whitespace-nowrap text-text-2 no-underline aria-[current=true]:font-bold aria-[current=true]:text-accent-text pointer-coarse:min-h-[44px] pointer-coarse:min-w-[44px] ${focusRing}`}
          lang={target}
          hrefLang={target}
          data-transition="off"
          href={switchLocalePath(pathname, target)}
          aria-current={target === locale ? 'true' : undefined}
          aria-label={t(LABEL_KEY[target])}
          onClick={(event) => handleClick(event, target)}
        >
          {target.toUpperCase()}
        </a>
      ))}
    </fieldset>
  )
}
