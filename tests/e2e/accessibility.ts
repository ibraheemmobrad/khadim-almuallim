import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Waits for the screen's title first, because a screen that is still loading is empty. */
export async function expectNoViolations(page: Page): Promise<void> {
  await expect(page.locator('h1')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}
