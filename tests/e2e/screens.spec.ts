import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SCREENS = [
  { name: 'home', path: './' },
  { name: 'documents', path: './#/documents' },
  { name: 'new document', path: './#/documents/new' },
  { name: 'new exam', path: './#/documents/new/exam' },
  { name: 'missing document', path: './#/documents/none' },
  { name: 'settings', path: './#/settings' },
  { name: 'profile', path: './#/profile' },
  { name: 'backup', path: './#/backup' },
];

for (const { name, path } of SCREENS) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${name} has no accessibility violations in ${colorScheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    });
  }

  test(`${name} fits a 320px screen with large touch targets`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(contentWidth).toBeLessThanOrEqual(320);

    for (const control of await page.locator('a, button, label').all()) {
      const box = await control.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(box?.width).toBeGreaterThanOrEqual(44);
    }
  });
}

test('moves focus to the title when the screen changes', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'ملخص' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'ملخص: مستند جديد' })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'خادم المعلم' })).toBeFocused();
});
