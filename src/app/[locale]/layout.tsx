import type { Metadata } from 'next'
import '@/styles/tokens.css'
import '@/styles/tailwind.css'
import '@/components/layout/layout.css'
import '@/lib/motion/magnetic.css'
import '@/lib/motion/motion-off.css'
import '@/lib/theme/theme-fade.css'
import '@/styles/reset.css'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Cursor from '@/components/layout/Cursor'
import { fontVariableClasses } from '@/components/layout/fonts'
import ScrollToTop from '@/components/layout/ScrollToTop'
import SiteFooter from '@/components/layout/SiteFooter'
import SiteHeader from '@/components/layout/SiteHeader'
import { requireLocale } from '@/lib/i18n/requireLocale'
import { routing } from '@/lib/i18n/routing'
import MotionProvider from '@/lib/motion/MotionProvider'
import { motionBootScript } from '@/lib/motion/motion'
import { revealBootScript } from '@/lib/reveal/boot'
import { themeBootScript } from '@/lib/theme/theme'
import PageCurtain from '@/lib/transition/PageCurtain'
import { siteUrl } from '@/lib/utils/siteUrl'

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
          <MotionProvider>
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
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
