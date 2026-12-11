import { defineConfig, devices } from '@playwright/test';

// E2E_BASE_URL permite apuntar a preview o a un entorno local.
const baseURL = process.env.E2E_BASE_URL ?? 'https://istqb-study-app.amplify.app';

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    locale: 'es-ES',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
