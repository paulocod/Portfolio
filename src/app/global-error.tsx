'use client'

import '../styles/tokens.css'
import '../styles/reset.css'
import './[locale]/globals.css'
import { useEffect, useState } from 'react'
import ErrorScreen from '@/layout/ErrorScreen'
import { fontVariableClasses } from '@/layout/fonts'
import en from '@/messages/en/Error.json'
import pt from '@/messages/pt/Error.json'
import { motionBootScript } from '@/motion/motion'
import { themeBootScript } from '@/theme/theme'

type Props = {
  error: unknown
  retry: () => void
}

const localeOfPath = (pathname: string): 'en' | 'pt' =>
  pathname.split('/')[1] === 'pt' ? 'pt' : 'en'

export default function GlobalError({ retry }: Props) {
  const [locale, setLocale] = useState<'en' | 'pt'>('en')

  useEffect(() => {
    setLocale(localeOfPath(window.location.pathname))
  }, [])

  const screens = locale === 'pt' ? ([pt, en] as const) : ([en, pt] as const)
  const langs = locale === 'pt' ? (['pt', 'en'] as const) : (['en', 'pt'] as const)

  return (
    <html
      className={fontVariableClasses}
      lang={locale}
      dir="ltr"
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: script inline e constante do tema
          dangerouslySetInnerHTML={{ __html: `${themeBootScript};${motionBootScript}` }}
        />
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
