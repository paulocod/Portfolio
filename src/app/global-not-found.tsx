import '../styles/tokens.css'
import '../layout/layout.css'
import '../motion/magnetic.css'
import '../reveal/reveal.css'
import '../motion/motion-off.css'
import '../theme/theme-fade.css'
import '../styles/reset.css'
import './[locale]/globals.css'
import { headers } from 'next/headers'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { isLocale, routing } from '@/i18n/routing'
import { fontVariableClasses } from '@/layout/fonts'
import SiteFooter from '@/layout/SiteFooter'
import SiteHeader from '@/layout/SiteHeader'
import { motionBootScript } from '@/motion/motion'
import NotFoundPage from '@/notfound/NotFoundPage'
import { rubikGlitch } from '@/notfound/rubik'
import { themeBootScript } from '@/theme/theme'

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
