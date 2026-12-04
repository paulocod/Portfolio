import { defineConfig } from 'vitest/config'
import { publishedJournalSlugs } from './journal.config.mjs'

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    env: { JOURNAL_SLUGS: publishedJournalSlugs().join(',') },
    server: { deps: { inline: ['next-intl'] } },
  },
})
