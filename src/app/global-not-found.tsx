import '@/styles/tokens.css'
import '@/styles/tailwind.css'
import '@/components/layout/layout.css'
import '@/lib/motion/magnetic.css'
import '@/lib/motion/motion-off.css'
import '@/lib/theme/theme-fade.css'
import '@/styles/reset.css'
import './[locale]/globals.css'
import { headers } from 'next/headers'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { fontVariableClasses } from '@/components/layout/fonts'
import SiteFooter from '@/components/layout/SiteFooter'
import SiteHeader from '@/components/layout/SiteHeader'
import NotFoundPage from '@/features/notfound/NotFoundPage'
import { rubikGlitch } from '@/features/notfound/rubik'
import { isLocale, routing } from '@/lib/i18n/routing'
import { motionBootScript } from '@/lib/motion/motion'
import { themeBootScript } from '@/lib/theme/theme'

export default async function GlobalNotFound() {
  const requested = (await headers()).get('x-site-locale')
  const locale = isLocale(requested) ? requested : routing.defaultLocale
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'Layout' })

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
        <a className="site-skip-link" href="#main-content">
          {t('SkipLink')}
        </a>
        <NextIntlClientProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>
            <NotFoundPage glitchClassName={rubikGlitch.variable} />
          </main>
          <SiteFooter locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
