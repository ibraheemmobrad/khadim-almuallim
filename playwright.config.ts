import { defineConfig, devices } from '@playwright/test';
import { BASE_PATH, PREVIEW_PORT } from './app.config.ts';

const appUrl = `http://localhost:${String(PREVIEW_PORT)}${BASE_PATH}`;
// Optional: use an already installed Chromium instead of the one Playwright downloads.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: 'tests/e2e',
  // Tests share one dist/ folder and the update test replaces its service worker for a moment.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    ...devices['Pixel 7'],
    baseURL: appUrl,
    locale: 'ar',
    trace: 'retain-on-failure',
    ...(executablePath ? { launchOptions: { executablePath } } : { channel: 'chromium' }),
  },
  webServer: { command: 'pnpm run preview', url: appUrl, reuseExistingServer: false },
});
