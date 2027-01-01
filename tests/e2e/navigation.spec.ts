import { expect, test, type Page } from '@playwright/test';
import {
  sampleBookBackup,
  sampleBackup,
  sampleExportOpen,
  SAMPLE_DOCUMENT_ID,
} from './sample-backup';

const DOCUMENT_PATH = `./#/documents/${SAMPLE_DOCUMENT_ID}`;

/** Counts the moments without any title, when the screen is blank and a screen reader silent. */
async function blankMomentsWatch(page: Page): Promise<() => Promise<number>> {
  await page.evaluate(() => {
    document.body.dataset.blankMoments = '0';
    new MutationObserver(() => {
      if (document.querySelector('h1')) return;
      document.body.dataset.blankMoments = String(Number(document.body.dataset.blankMoments) + 1);
    }).observe(document.body, { childList: true, subtree: true });
  });
  return () => page.evaluate(() => Number(document.body.dataset.blankMoments));
}

const title = (page: Page, name: string) =>
  expect(page.getByRole('heading', { level: 1, name })).toBeFocused();

test('every screen of a document opens without a blank moment', async ({ page }) => {
  await sampleExportOpen(page, sampleBackup());
  await page.goto(DOCUMENT_PATH);
  const documentTitle = page.getByRole('heading', { level: 1, name: 'امتحان دورة الماء' });
  await expect(documentTitle).toBeVisible();
  const blankMoments = await blankMomentsWatch(page);

  await page
    .getByRole('region', { name: 'المحتوى' })
    .getByRole('listitem')
    .getByRole('link')
    .first()
    .click();
  await title(page, 'عنوان');
  await page.getByRole('link', { name: 'رجوع' }).click();
  // Focus returns to the row that was opened.
  await expect(documentTitle).toBeVisible();
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await title(page, 'ماذا تضيف؟');
  await page.getByRole('link', { name: /إدخال سريع/ }).click();
  await title(page, 'إدخال سريع');
  await page.getByRole('textbox').fill('ما عاصمة مصر؟');
  await page.getByRole('button', { name: 'راجع الأسئلة' }).click();
  await title(page, 'مراجعة الأسئلة');
  await page.getByRole('link', { name: 'رجوع' }).click();
  await expect(documentTitle).toBeVisible();
  await page.getByRole('link', { name: 'اطبع أو احفظ PDF' }).click();
  await title(page, 'الطباعة وملف PDF');
  await page.getByRole('link', { name: /التصميم/ }).click();
  await title(page, 'تصميم الورقة');
  expect(await blankMoments()).toBe(0);
});

test('chapters open without a blank moment', async ({ page }) => {
  await sampleExportOpen(page, sampleBookBackup('official'));
  await page.goto(DOCUMENT_PATH);
  const chapterLinks = page
    .getByRole('region', { name: 'الفصول' })
    .getByRole('listitem')
    .getByRole('link');
  await expect(chapterLinks.first()).toBeVisible();
  const blankMoments = await blankMomentsWatch(page);
  await chapterLinks.first().click();
  await expect(page.getByRole('textbox', { name: 'عنوان الفصل' })).toBeVisible();
  await page.getByRole('link', { name: 'رجوع' }).click();
  await expect(chapterLinks.first()).toBeVisible();
  expect(await blankMoments()).toBe(0);
});
