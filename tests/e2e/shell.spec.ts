import { devices, expect, test, type Page } from '@playwright/test';

const DARK_BACKGROUND = 'rgb(14, 21, 18)';
const LIGHT_BACKGROUND = 'rgb(244, 248, 244)';

/** Stands in for Chrome's own event, which never fires in an automated browser. */
async function offerInstall(page: Page): Promise<void> {
  await page.evaluate(() => {
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: () => {
        window.dispatchEvent(new Event('appinstalled'));
        return Promise.resolve();
      },
    });
    window.dispatchEvent(event);
  });
}

test('keeps the chosen theme after a reload, whatever the device prefers', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./#/settings');
  await expect(page.locator('html')).toHaveCSS('background-color', LIGHT_BACKGROUND);

  await page.getByText('داكن', { exact: true }).click();
  await expect(page.getByRole('radio', { name: 'داكن' })).toBeChecked();
  await expect(page.locator('html')).toHaveCSS('background-color', DARK_BACKGROUND);

  await page.reload();
  await expect(page.getByRole('radio', { name: 'داكن' })).toBeChecked();
  await expect(page.locator('html')).toHaveCSS('background-color', DARK_BACKGROUND);
});

test('the theme can be changed with the keyboard alone', async ({ page }) => {
  await page.goto('./#/settings');
  await page.getByRole('radio', { name: 'مثل الجهاز' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'فاتح' })).toBeChecked();
});

test('tabs mark the current screen and never pile up in the back history', async ({ page }) => {
  await page.goto('./');
  const tabs = page.getByRole('navigation', { name: 'التنقل الرئيسي' });
  const historyLength = await page.evaluate(() => window.history.length);

  for (let round = 0; round < 3; round += 1) {
    await tabs.getByRole('link', { name: 'الإعدادات' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'الإعدادات' })).toBeFocused();
    await expect(tabs.getByRole('link', { name: 'الإعدادات' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await tabs.getByRole('link', { name: 'الرئيسية' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'خادم المعلم' })).toBeFocused();
  }

  expect(await page.evaluate(() => window.history.length)).toBe(historyLength + 1);
});

test('the back button of a screen opened directly leads to its parent', async ({ page }) => {
  await page.goto('./#/documents/new');
  await page.getByRole('link', { name: 'رجوع' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'مستنداتي' })).toBeVisible();
});

test('an unknown address leads home', async ({ page }) => {
  await page.goto('./#/no-such-screen');
  await expect(page.getByRole('heading', { level: 1, name: 'خادم المعلم' })).toBeVisible();
});

test('offers installation on Android and confirms it', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'ثبّت التطبيق' })).toBeHidden();
  await offerInstall(page);
  await page.getByRole('button', { name: 'ثبّت التطبيق' }).click();
  await expect(page.getByText('تم التثبيت.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'ثبّت التطبيق' })).toBeHidden();
});

test('hides installation when the app already runs from the home screen', async ({ page }) => {
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
      matchMedia(query === '(display-mode: standalone)' ? 'all' : query);
  });
  await page.goto('./');
  await offerInstall(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'ثبّت التطبيق' })).toBeHidden();
});

test.describe('on iPhone', () => {
  test.use({ userAgent: devices['iPhone 15'].userAgent });

  test('explains how to add the app to the home screen', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByText('اختر «إضافة إلى الشاشة الرئيسية».')).toBeVisible();
  });
});
