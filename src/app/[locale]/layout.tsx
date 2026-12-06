import type { Metadata } from 'next'
import '@/styles/globals.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import UmamiScript from '@/components/layout/analytics/UmamiScript'
import Cursor from '@/components/layout/effects/Cursor'
import PageCurtain from '@/components/layout/effects/PageCurtain'
import ScrollToTop from '@/components/layout/effects/ScrollToTop'
import SiteFooter from '@/components/layout/footer/SiteFooter'
import SiteHeader from '@/components/layout/header/SiteHeader'
import { skipLink } from '@/components/ui/styles'
import { resolveUmami } from '@/lib/analytics/umami'
import { fontVariableClasses } from '@/lib/fonts/siteFonts'
import { requireLocale } from '@/lib/i18n/requireLocale'
import { routing } from '@/lib/i18n/routing'
import MotionProvider from '@/lib/motion/MotionProvider'
import { motionBootScript } from '@/lib/motion/motionState'
import { revealBootScript } from '@/lib/reveal/jsClassScript'
import ThemeProvider from '@/lib/theme/ThemeProvider'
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
  const umami = resolveUmami(
    {
      src: process.env.NEXT_PUBLIC_UMAMI_SRC,
      id: process.env.NEXT_PUBLIC_UMAMI_ID,
      host: process.env.NEXT_PUBLIC_UMAMI_HOST,
    },
    siteUrl,
  )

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
            __html: `${revealBootScript};${motionBootScript}`,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <a className={skipLink} href="#main-content">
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
              <UmamiScript config={umami} />
              <ScrollToTop />
              <Cursor />
              <PageCurtain />
            </MotionProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
