import nextEnv from '@next/env'
import { defineConfig, devices } from 'playwright/test'

nextEnv.loadEnvConfig(process.cwd())

const PORT = 3100
const remote = process.env.E2E_BASE

export default defineConfig({
  testDir: 'e2e',
  testIgnore: 'visual/**',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: remote ?? `http://localhost:${PORT}`,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: remote
    ? undefined
    : {
        command: `npx next start --port ${PORT}`,
        url: `http://localhost:${PORT}/robots.txt`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
})
