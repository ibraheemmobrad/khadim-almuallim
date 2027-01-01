import { expect, type Page } from '@playwright/test';

export async function openAndWaitForOfflineReady(page: Page): Promise<void> {
  await page.goto('./');
  await expect(page.getByText('التطبيق جاهز للعمل بلا إنترنت.')).toBeVisible();
}
