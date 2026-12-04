'use client'

import { useTranslations } from 'next-intl'
import type { MouseEvent } from 'react'
import type { Locale } from '../../lib/i18n/routing'
import { switchLocalePath } from '../../lib/i18n/switchLocale'

const ORDER: Locale[] = ['pt', 'en']

const LABEL_KEY = { pt: 'LanguagePt', en: 'LanguageEn' } as const

type LanguageSwitchProps = {
  locale: Locale
  pathname: string
}

const isPlainClick = (event: MouseEvent<HTMLAnchorElement>): boolean =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

export const LanguageSwitch = ({ locale, pathname }: LanguageSwitchProps) => {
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
    <fieldset className="lang-switch" aria-label={t('Language')}>
      {ORDER.map((target) => (
        <a
          key={target}
          className="lang-switch__link"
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
