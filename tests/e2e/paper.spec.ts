import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { sampleBackup, sampleExportOpen } from './sample-backup';

const DESIGNS = [
  'official',
  'classic',
  'modern',
  'calm',
  'islamic',
  'playful',
  'inkSaver',
  'largePrint',
];

/** Chromium writes page objects as plain text, so they can be counted without a PDF library. */
function pdfPageCount(pdf: Buffer): number {
  return pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
}

async function expectNoViolations(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

for (const designKey of DESIGNS) {
  test(`the ${designKey} design prints every page and nothing more`, async ({ page }) => {
    await sampleExportOpen(page, sampleBackup({ designKey }));
    await expect(page.getByRole('img', { name: 'كتاب مفتوح' })).toBeVisible();
    await expectNoViolations(page);
    const pdf = await page.pdf({ preferCSSPageSize: true });
    // The sample fills one page, and its image and page break start two more.
    expect(pdfPageCount(pdf)).toBe(3);
  });
}

test('the paper shows the letterhead, the facts and the content', async ({ page }) => {
  await sampleExportOpen(page, sampleBackup());
  const paper = page.getByRole('region', { name: 'معاينة الورقة' });
  for (const text of ['وزارة التعليم', 'مدرسة النور', 'المعلم: أحمد السالم', '٤٥ دقيقة']) {
    await expect(paper.getByText(text)).toBeVisible();
  }
  await expect(paper.getByText('١٦ رمضان ١٤٤٧ هـ، الموافق ٥ مارس ٢٠٢٦ م')).toBeVisible();
  await expect(paper.getByRole('img', { name: 'شعار الجهة' })).toBeVisible();
  await expect(paper.getByRole('columnheader', { name: 'المرحلة' })).toBeVisible();
});

test('table cells start at the side of their language, numbers included', async ({ page }) => {
  const table = {
    type: 'table',
    rows: [
      ['العدد', 'الكلمة'],
      ['١٢', 'word'],
    ],
    hasHeaderRow: true,
  };
  await sampleExportOpen(page, sampleBackup({ contents: [table] }));
  const textSide = (name: string) =>
    page.getByRole('cell', { name }).evaluate((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      const text = range.getBoundingClientRect();
      const box = cell.getBoundingClientRect();
      return text.left - box.left > box.right - text.right ? 'right' : 'left';
    });
  expect(await textSide('١٢')).toBe('right');
  expect(await textSide('word')).toBe('left');
});

test('the print button opens the print window with the title as file name', async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => {
      document.documentElement.dataset.printedTitle = document.title;
    };
  });
  await sampleExportOpen(page, sampleBackup());
  await page.getByRole('button', { name: 'احفظ ملف PDF أو اطبع' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-printed-title', 'امتحان دورة الماء');
});

test('a chosen design is saved at once and described in words', async ({ page }) => {
  await sampleExportOpen(page, sampleBackup());
  await page.getByRole('link', { name: 'التصميم: رسمي' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'تصميم الورقة' })).toBeFocused();
  const islamic = page.getByRole('radio', { name: 'إسلامي' });
  await expect(islamic).toHaveAccessibleDescription(/نجمة ثمانية/);
  await islamic.check();
  await page.getByRole('combobox', { name: 'حجم الخط' }).selectOption('كبير');
  await page.getByRole('checkbox', { name: /أظهر الشعار/ }).uncheck();
  await expectNoViolations(page);

  await page.goBack();
  await page.reload();
  await expect(page.getByRole('link', { name: 'التصميم: إسلامي' })).toBeVisible();
  const paper = page.getByRole('region', { name: 'معاينة الورقة' });
  await expect(paper.getByText('مدرسة النور')).toBeHidden();
  await expect(paper.getByRole('article')).toHaveAttribute('data-font-scale', 'large');
});

test('the check names the problem and leads to the place to fix it', async ({ page }) => {
  await sampleExportOpen(page, sampleBackup());
  await page.getByRole('link', { name: 'العنصر ١٤، فقرة فارغ' }).click();
  await page.getByRole('textbox', { name: 'النص' }).fill('انتهت الأسئلة');
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await expect(page.getByText('لا ملاحظات. الورقة جاهزة.')).toBeVisible();
  await expect(page.getByText('انتهت الأسئلة')).toBeVisible();
});

test('an empty document offers nothing to print', async ({ page }) => {
  await page.goto('./#/documents/new/freeform');
  await page.getByRole('textbox', { name: 'العنوان' }).fill('فارغ');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await page.getByRole('link', { name: 'اطبع أو احفظ PDF' }).click();
  await expect(page.getByText('المستند فارغ، فلا شيء يُطبع بعد.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'احفظ ملف PDF أو اطبع' })).toBeHidden();
});

test('the logo is added and deleted in the profile', async ({ page }) => {
  await page.goto('./#/profile');
  await page.getByLabel('اختر صورة الشعار').setInputFiles('public/icons/pwa-512.png');
  await expect(page.getByText('حُفظ الشعار.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('img', { name: 'الشعار الحالي' })).toBeVisible();
  await page.getByRole('button', { name: 'احذف الشعار' }).click();
  await expect(page.getByText('حُذف الشعار.')).toBeVisible();
  await expect(page.getByRole('img', { name: 'الشعار الحالي' })).toBeHidden();
});

test('the paper screens fit a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await sampleExportOpen(page, sampleBackup({ designKey: 'largePrint' }));
  const contentWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await contentWidth()).toBeLessThanOrEqual(320);
  await page.getByRole('link', { name: 'التصميم: خط مكبّر' }).click();
  await expect(page.getByRole('radio', { name: 'رسمي' })).toBeVisible();
  expect(await contentWidth()).toBeLessThanOrEqual(320);
});
