import type { Metadata } from 'next'
import '../../styles/tokens.css'
import '../../layout/layout.css'
import '../../motion/magnetic.css'
import '../../reveal/reveal.css'
import '../../motion/motion-off.css'
import '../../theme/theme-fade.css'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Inter, Space_Grotesk, Space_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { requireLocale } from '@/i18n/requireLocale'
import Cursor from '@/layout/Cursor'
import ScrollToTop from '@/layout/ScrollToTop'
import SiteFooter from '@/layout/SiteFooter'
import SiteHeader from '@/layout/SiteHeader'
import { motionBootScript } from '@/motion/motion'
import { revealBootScript } from '@/reveal/boot'
import { themeBootScript } from '@/theme/theme'
import PageCurtain from '@/transition/PageCurtain'
import { siteUrl } from '@/utils/siteUrl'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  display: 'swap',
  variable: '--font-space-grotesk',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-space-mono',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '600'],
  display: 'swap',
  preload: false,
  variable: '--font-inter',
})

const notoSansJp = localFont({
  src: '../../fonts/NotoSansJP-subset.woff2',
  weight: '400 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-noto-sans-jp',
})

export const metadata: Metadata = {
  description: 'Welcome to my portfolio',
  metadataBase: new URL(siteUrl),
  manifest: '/manifest.json',
  openGraph: {
    title: 'Paulo Campos',
    description: 'Welcome to my portfolio',
    type: 'website',
    siteName: 'Paulo Campos Portfolio',
    url: siteUrl,
    images: [
      {
        url: `${siteUrl}/imgs/grid-home.svg`,
        width: 1200,
        height: 630,
        alt: 'Portfolio Paulo Campos',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Paulo Campos',
    description: 'Welcome to my portfolio',
    images: [`${siteUrl}/imgs/grid-home.svg`],
  },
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
      className={`${spaceGrotesk.variable} ${spaceMono.variable} ${inter.variable} ${notoSansJp.variable}`}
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
