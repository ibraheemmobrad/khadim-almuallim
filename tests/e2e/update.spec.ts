import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openAndWaitForOfflineReady } from './open-app.ts';

const SERVICE_WORKER_FILE = 'dist/sw.js';

test('offers a new build and applies it only on request', async ({ page }) => {
  await openAndWaitForOfflineReady(page);
  await page.reload();
  const currentServiceWorker = await readFile(SERVICE_WORKER_FILE, 'utf8');

  try {
    await appendFile(SERVICE_WORKER_FILE, '\n// simulated new build\n');
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update();
    });
    await expect(page.getByText('يتوفر إصدار جديد من التطبيق.')).toBeVisible();

    const reloaded = page.waitForEvent('load');
    await page.getByRole('button', { name: 'حدّث الآن' }).click();
    await reloaded;
    await expect(page.getByText('يتوفر إصدار جديد من التطبيق.')).toBeHidden();
  } finally {
    await writeFile(SERVICE_WORKER_FILE, currentServiceWorker);
  }
});
