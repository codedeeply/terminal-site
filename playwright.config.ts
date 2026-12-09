import { defineConfig, devices } from '@playwright/test';

// Runs against the production Docker image (see scripts/e2e.sh), so the
// nginx origin lock is part of what's tested. The token is a throwaway value.
const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:3000';
const token = process.env.ORIGIN_AUTH_TOKEN;

if (!token) {
  throw new Error('ORIGIN_AUTH_TOKEN must be set for e2e tests');
}

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    extraHTTPHeaders: { 'X-Origin-Auth': token },
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
