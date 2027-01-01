import { defineConfig, devices } from '@playwright/test';
import { BASE_PATH, PREVIEW_PORT } from './app.config.ts';

const appUrl = `http://localhost:${String(PREVIEW_PORT)}${BASE_PATH}`;
// Optional: use an already installed Chromium instead of the one Playwright downloads.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

const UPDATE_TEST = 'update.spec.ts';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 3,
  projects: [
    { name: 'app', testIgnore: UPDATE_TEST },
    // Runs alone at the end, because it changes the service worker that all tests share.
    { name: 'update', testMatch: UPDATE_TEST, dependencies: ['app'] },
  ],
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
