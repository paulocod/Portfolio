import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { publishedJournalSlugs } from './journal.config.mjs'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    env: { JOURNAL_SLUGS: publishedJournalSlugs().join(',') },
    server: { deps: { inline: ['next-intl'] } },
  },
})
