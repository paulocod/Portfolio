import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { headers } from './headers.config.ts'
import { publishedJournalSlugs } from './journal.config.ts'

const withNextIntl = createNextIntlPlugin('./src/lib/i18n/request.ts')

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  devIndicators: false,
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
  },
  headers,
  typescript: {
    tsconfigPath: 'tsconfig.build.json',
  },
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
  outputFileTracingIncludes: {
    '/**': ['./content/journal/**/*'],
    '/[locale]/opengraph-image': ['./src/lib/fonts/og/**/*', './src/styles/tokens.css'],
    '/[locale]/journal/[slug]/opengraph-image': [
      './src/lib/fonts/og/**/*',
      './src/styles/tokens.css',
    ],
  },
  env: {
    JOURNAL_SLUGS: publishedJournalSlugs().join(','),
  },
}

export default withNextIntl(nextConfig)
