import { defineConfig, devices } from '@playwright/test';

// Credenciales locales (E2E_EMAIL, E2E_PASSWORD) desde e2e/.env.local, que no se versiona.
// En CI no existe el archivo y las variables vienen de los secrets.
try {
  process.loadEnvFile('.env.local');
} catch {
  // sin archivo: se usa el entorno tal cual
}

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
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /mobile\.spec\.ts/ },
  ],
});
