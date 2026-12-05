import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { publishedJournalSlugs } from './journal.config.ts'

const shared = {
  resolve: {
    tsconfigPaths: true,
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}

const common = {
  env: { JOURNAL_SLUGS: publishedJournalSlugs().join(',') },
  server: { deps: { inline: ['next-intl'] } },
}

export default defineConfig({
  test: {
    projects: [
      {
        ...shared,
        test: {
          ...common,
          name: 'node',
          environment: 'node',
          include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
          exclude: ['src/**/*.dom.test.{ts,tsx}'],
        },
      },
      {
        ...shared,
        test: {
          ...common,
          name: 'dom',
          environment: 'jsdom',
          include: ['src/**/*.dom.test.{ts,tsx}'],
          setupFiles: ['vitest.dom.setup.ts'],
          css: true,
        },
      },
    ],
  },
})
