import { expect, test } from '@playwright/test';
import { BASE_PATH } from '../../app.config.ts';
import { openAndWaitForOfflineReady } from './open-app.ts';

test('is installable and keeps every request under the base path', async ({ page }) => {
  const requestPaths: string[] = [];
  const consoleErrors: string[] = [];
  page.on('request', (request) => requestPaths.push(new URL(request.url()).pathname));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await openAndWaitForOfflineReady(page);

  const devtools = await page.context().newCDPSession(page);
  const { installabilityErrors } = await devtools.send('Page.getInstallabilityErrors');
  // Playwright contexts are incognito, which is the only accepted reason.
  expect(installabilityErrors.map(({ errorId }) => errorId)).toEqual(['in-incognito']);

  const manifest = await devtools.send('Page.getAppManifest');
  expect(manifest.errors).toEqual([]);
  expect(JSON.parse(manifest.data ?? '{}')).toMatchObject({ lang: 'ar', dir: 'rtl', scope: './' });

  expect(requestPaths.filter((path) => !path.startsWith(BASE_PATH))).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('every screen works offline after the first visit', async ({ page, context }) => {
  await openAndWaitForOfflineReady(page);
  await context.setOffline(true);
  await page.reload();

  await expect(page.getByRole('heading', { level: 1, name: 'خادم المعلم' })).toBeVisible();
  await page.getByRole('link', { name: 'جرّب حفظ ورقة PDF' }).click();
  await expect(page.getByRole('heading', { name: 'امتحان العلوم' })).toBeVisible();

  await page.getByRole('link', { name: 'رجوع' }).click();
  await page.getByRole('link', { name: 'الإعدادات' }).click();
  await expect(page.getByText('جاهز', { exact: true })).toBeVisible();
});
