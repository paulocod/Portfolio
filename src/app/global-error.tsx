'use client'

import '@/styles/tokens.css'
import '@/styles/tailwind.css'
import '@/components/layout/layout.css'
import '@/styles/reset.css'
import './[locale]/globals.css'
import { captureException } from '@sentry/nextjs'
import { useEffect, useState } from 'react'
import ErrorScreen from '@/components/layout/ErrorScreen'
import { fontVariableClasses } from '@/components/layout/fonts'
import { prefersLightOf, resolveTheme, THEME_KEY, type Theme } from '@/lib/theme/theme'
import en from '@/messages/en/Error.json'
import pt from '@/messages/pt/Error.json'

type Props = {
  error: unknown
  retry: () => void
}

const storedTheme = (): string | null => {
  try {
    return window.localStorage.getItem(THEME_KEY)
  } catch {
    return null
  }
}

const localeOfPath = (pathname: string): 'en' | 'pt' =>
  pathname.split('/')[1] === 'pt' ? 'pt' : 'en'

export default function GlobalError({ error, retry }: Props) {
  const [locale, setLocale] = useState<'en' | 'pt'>('en')
  const [theme, setTheme] = useState<Theme>('dark')

  useEffect(() => {
    captureException(error)
  }, [error])

  useEffect(() => {
    setLocale(localeOfPath(window.location.pathname))
    setTheme(resolveTheme(storedTheme(), prefersLightOf(window)()))
  }, [])

  const screens = locale === 'pt' ? ([pt, en] as const) : ([en, pt] as const)
  const langs = locale === 'pt' ? (['pt', 'en'] as const) : (['en', 'pt'] as const)

  return (
    <html
      className={fontVariableClasses}
      lang={locale}
      dir="ltr"
      data-theme={theme}
      suppressHydrationWarning
    >
      <head>
        <title>{`${screens[0].Heading} / ${screens[1].Heading}`}</title>
      </head>
      <body>
        <main id="main-content" tabIndex={-1}>
          {screens.map((copy, index) => (
            <ErrorScreen
              key={langs[index]}
              id={`error-${langs[index]}`}
              copy={copy}
              homeHref={`/${langs[index]}`}
              onRetry={retry}
              lang={index === 0 ? undefined : langs[index]}
              headingLevel={index === 0 ? 1 : 2}
              compact
            />
          ))}
        </main>
      </body>
    </html>
  )
}
