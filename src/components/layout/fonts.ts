import { Inter, Space_Grotesk, Space_Mono } from 'next/font/google'
import localFont from 'next/font/local'

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  display: 'swap',
  variable: '--font-space-grotesk',
})

export const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-space-mono',
})

export const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '600'],
  display: 'swap',
  preload: false,
  variable: '--font-inter',
})

export const notoSansJp = localFont({
  src: '../../lib/fonts/NotoSansJP-subset.woff2',
  weight: '400 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-noto-sans-jp',
})

export const fontVariableClasses = [spaceGrotesk, spaceMono, inter, notoSansJp]
  .map((font) => font.variable)
  .join(' ')
