import type { Metadata } from 'next'
import '../../styles/tokens.css'
import '../../layout/layout.css'
import '../../motion/magnetic.css'
import '../../reveal/reveal.css'
import '../../motion/motion-off.css'
import '../../theme/theme-fade.css'
import '../../styles/reset.css'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { requireLocale } from '@/i18n/requireLocale'
import { routing } from '@/i18n/routing'
import Cursor from '@/layout/Cursor'
import { fontVariableClasses } from '@/layout/fonts'
import ScrollToTop from '@/layout/ScrollToTop'
import SiteFooter from '@/layout/SiteFooter'
import SiteHeader from '@/layout/SiteHeader'
import { motionBootScript } from '@/motion/motion'
import { revealBootScript } from '@/reveal/boot'
import { themeBootScript } from '@/theme/theme'
import PageCurtain from '@/transition/PageCurtain'
import { siteUrl } from '@/utils/siteUrl'

export const dynamicParams = false

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const locale = requireLocale((await params).locale)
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
          dangerouslySetInnerHTML={{
            __html: `${themeBootScript};${revealBootScript};${motionBootScript}`,
          }}
        />
      </head>
      <body>
        <a className="site-skip-link" href="#main-content">
          {t('SkipLink')}
        </a>
        <NextIntlClientProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter locale={locale} />
          <Analytics />
          <SpeedInsights />
          <ScrollToTop />
          <Cursor />
          <PageCurtain />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
