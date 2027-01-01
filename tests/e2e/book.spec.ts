import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { sampleBookBackup, sampleExportOpen } from './sample-backup';

async function expectNoViolations(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

function pdfPageCount(pdf: Buffer): number {
  return pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
}

/** Pages that the named places of a PDF are on. Chromium writes both as plain text. */
function pdfPagesByTarget(pdf: Buffer): Map<string, number> {
  const text = pdf.toString('latin1');
  const pageIds = [...text.matchAll(/(\d+) 0 obj\s*<<\s*\/Type\s*\/Page\b/g)].map(([, id]) => id);
  const kids = [...text.matchAll(/\/Kids\s*\[([^\]]*)\]/g)]
    .flatMap(([, list]) => [...(list ?? '').matchAll(/(\d+) 0 R/g)].map(([, id]) => id))
    .filter((id) => pageIds.includes(id));
  return new Map(
    [...text.matchAll(/\/(paper-[\w-]+)\s*\[(\d+) 0 R/g)].map(([, name, id]) => [
      name ?? '',
      kids.indexOf(id) + 1,
    ]),
  );
}

const title = (page: Page, name: string) => page.getByRole('heading', { level: 1, name });

async function paragraphAdd(page: Page, text: string): Promise<void> {
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await page.getByRole('button', { name: 'فقرة', exact: true }).click();
  await page.getByRole('textbox', { name: 'النص' }).fill(text);
  await expect(page.getByText('محفوظ.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'تم', exact: true }).click();
}

test('writes a book of chapters, reorders them and deletes one', async ({ page }) => {
  await page.goto('./#/documents/new/book');
  await page.getByRole('textbox', { name: 'العنوان', exact: true }).fill('كتاب الكسور');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await expectNoViolations(page);

  await page.getByRole('link', { name: /الفصل ١/ }).click();
  await page.getByRole('textbox', { name: 'عنوان الفصل' }).fill('جمع الكسور');
  await expect(title(page, 'الفصل ١: جمع الكسور')).toBeVisible();
  await paragraphAdd(page, 'نص الجمع');
  await expect(title(page, 'الفصل ١: جمع الكسور')).toBeVisible();
  await expect(page.getByRole('link', { name: /نص الجمع/ })).toBeFocused();
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await expect(page.getByRole('link', { name: /جمع الكسور/ })).toBeFocused();

  await page.getByRole('button', { name: 'أضف فصلًا' }).click();
  await expect(title(page, 'الفصل ٢')).toBeFocused();
  await page.getByRole('textbox', { name: 'عنوان الفصل' }).fill('المقدمة');
  await paragraphAdd(page, 'نص المقدمة');
  await page.getByRole('button', { name: 'انقل لأعلى' }).click();
  await expect(page.getByText('نُقل. الترتيب: ١ من ٢')).toBeVisible();
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await expect(page.getByRole('listitem').getByText(/^(المقدمة|الفصل .*)$/)).toHaveText([
    'المقدمة',
    'الفصل ١: جمع الكسور',
  ]);

  // Content goes to the chapter it was added from, although another one is last.
  await page.getByRole('link', { name: /المقدمة/ }).click();
  await expect(page.getByRole('link', { name: /نص المقدمة/ })).toBeVisible();
  await paragraphAdd(page, 'تتمة');
  await expect(page.getByRole('link', { name: /تتمة/ })).toBeVisible();

  await page.getByRole('button', { name: 'احذف الفصل' }).click();
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'نعم، احذف' }).click();
  await expect(page.getByText('حُذف الفصل.')).toBeVisible();
  await expect(page.getByRole('link', { name: /المقدمة/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /جمع الكسور/ })).toBeVisible();
});

for (const designKey of ['official', 'classic', 'modern', 'islamic', 'largePrint']) {
  test(`a ${designKey} book has a cover, contents and chapters on new pages`, async ({ page }) => {
    await sampleExportOpen(page, sampleBookBackup(designKey));
    await expectNoViolations(page);
    const pdf = await page.pdf({ preferCSSPageSize: true });
    // Cover, contents, then three short chapters.
    expect(pdfPageCount(pdf)).toBe(5);
  });
}

test('the contents lead to the chapters and the check finds empty ones', async ({ page }) => {
  await sampleExportOpen(page, sampleBookBackup('official'));
  const paper = page.getByRole('region', { name: 'معاينة الورقة' });
  await expect(paper.getByText('تأليف أحمد السالم')).toBeVisible();
  const contents = paper.getByRole('navigation', { name: 'المحتويات' });
  await expect(contents.getByRole('link')).toHaveText([
    'المقدمة',
    'الفصل ١: جمع الكسور',
    'المقامات المتساوية',
    'الفصل ٢: طرح الكسور',
  ]);
  const address = page.url();
  await contents.getByRole('link', { name: 'الفصل ٢: طرح الكسور' }).click();
  await expect(paper.getByRole('heading', { name: 'الفصل ٢ طرح الكسور' })).toBeFocused();
  expect(page.url()).toBe(address);

  await page.getByRole('link', { name: /الفصل ٣.*فصل فارغ/ }).click();
  await expect(title(page, 'الفصل ٣')).toBeVisible();
});

for (const designKey of ['official', 'islamic']) {
  test(`a ${designKey} table of contents gives the real pages`, async ({ page }) => {
    const sentence = 'ينتقل الماء بين سطح الأرض والغلاف الجوي في حركة مستمرة. ';
    const tableOf = (rowCount: number, cellLength: number) => ({
      type: 'table',
      rows: [
        ['المرحلة', 'ما يحدث'],
        ...Array.from({ length: rowCount }, () => ['التبخر', sentence.repeat(cellLength)]),
      ],
      hasHeaderRow: true,
    });
    const contents = [
      { type: 'paragraph', text: sentence.repeat(70) },
      { type: 'heading', text: 'قبل الجدول', level: 1 },
      tableOf(90, 1),
      { type: 'heading', text: 'بعد الجدول', level: 1 },
      // Rows that barely fit a page once kept the app counting for ever.
      tableOf(3, 52),
      { type: 'heading', text: 'بعد الصفوف الطويلة', level: 1 },
    ];
    await sampleExportOpen(page, sampleBookBackup(designKey, contents));
    const pdf = await page.pdf({ preferCSSPageSize: true });
    const realPages = pdfPagesByTarget(pdf);
    const entries = await page.locator('.paper-contents a').evaluateAll((links) =>
      links.map((link) => ({
        target: link.getAttribute('href')?.slice(1) ?? '',
        page: link.getAttribute('data-page'),
      })),
    );
    expect(entries).toHaveLength(7);
    const format = new Intl.NumberFormat('ar-u-nu-arab');
    expect(entries.map((entry) => entry.page)).toEqual(
      entries.map(({ target }) => format.format(realPages.get(target) ?? 0)),
    );
    expect(realPages.get(entries.at(-1)?.target ?? '')).toBeGreaterThan(9);
  });
}

test('the turned square beside islamic headings stays inside the page', async ({ page }) => {
  // It once stuck out by two pixels, and the browser shrank every page to make room for it.
  await sampleExportOpen(page, sampleBookBackup('islamic'));
  const heading = page.locator('.paper-chapter h3').first();
  const { size, room } = await heading.evaluate((element) => {
    const square = getComputedStyle(element, '::before');
    return {
      size: Number.parseFloat(square.inlineSize),
      room: Number.parseFloat(square.marginInlineStart),
    };
  });
  expect(room).toBeGreaterThanOrEqual((size * (Math.SQRT2 - 1)) / 2);
});
