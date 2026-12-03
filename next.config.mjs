import createNextIntlPlugin from 'next-intl/plugin'
import { headers } from './headers.config.mjs'
import { publishedJournalSlugs } from './journal.config.mjs'
import { redirects } from './redirects.config.mjs'

const withNextIntl = createNextIntlPlugin()

const nextConfig = {
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
  },
  headers,
  redirects,
  experimental: {
    globalNotFound: true,
  },
  outputFileTracingIncludes: {
    '/**': ['./content/journal/**/*'],
    '/[locale]/opengraph-image': ['./src/fonts/og/**/*', './src/styles/tokens.css'],
    '/[locale]/journal/[slug]/opengraph-image': ['./src/fonts/og/**/*', './src/styles/tokens.css'],
  },
  env: {
    JOURNAL_SLUGS: publishedJournalSlugs().join(','),
  },
}

export default withNextIntl(nextConfig)
