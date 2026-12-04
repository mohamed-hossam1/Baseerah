import { defineConfig } from 'playwright/test'
import { existsSync } from 'node:fs'
import { loadE2EEnv } from './e2e/support/env'

const env = loadE2EEnv()
const executablePath = process.env.CHROME_PATH ?? (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)

export default defineConfig({
  testDir: './e2e/specs',
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 20_000 },
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  outputDir: 'test-results/e2e/artifacts',
  use: {
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
    launchOptions: { executablePath, args: ['--no-sandbox'] },
  },
  webServer: process.env.E2E_EXTERNAL_SERVER === '1'
    ? undefined
    : {
        command:
          process.env.E2E_SKIP_BUILD === '1'
            ? 'npm run start -- --hostname 127.0.0.1 --port 4179'
            : 'npm run build && npm run start -- --hostname 127.0.0.1 --port 4179',
        url: env.baseUrl,
        timeout: 300_000,
        reuseExistingServer: false,
        env: {
          ...process.env,
          NEXT_TELEMETRY_DISABLED: '1',
          NEXT_PUBLIC_SUPABASE_URL: env.supabaseUrl,
          NEXT_PUBLIC_SUPABASE_ANON_KEY: env.anonKey,
        },
      },
})