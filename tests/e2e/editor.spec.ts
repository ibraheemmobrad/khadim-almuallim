import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function documentCreate(page: Page): Promise<void> {
  await page.goto('./#/documents/new/freeform');
  await page.getByRole('textbox', { name: 'العنوان' }).fill('درس');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await expect(page.getByText('المستند فارغ.')).toBeVisible();
}

async function typeChoose(page: Page, typeName: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: 'ماذا تضيف؟' })).toBeFocused();
  await page.getByRole('button', { name: typeName, exact: true }).click();
}

async function blockAdd(page: Page, typeName: string): Promise<void> {
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await typeChoose(page, typeName);
}

async function paragraphAdd(page: Page, text: string): Promise<void> {
  await blockAdd(page, 'فقرة');
  await page.getByRole('textbox', { name: 'النص' }).fill(text);
  await page.getByRole('button', { name: 'تم', exact: true }).click();
}

const rows = (page: Page) => page.getByRole('main').getByRole('listitem');

async function expectNoViolations(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

test('saves what is written without any button, and returns focus to the block', async ({
  page,
}) => {
  await documentCreate(page);
  await blockAdd(page, 'فقرة');
  await page.getByRole('textbox', { name: 'النص' }).fill('الماء سر الحياة');
  // Leaves at once, before the delay of the automatic save.
  await page.goBack();
  await expect(page.getByRole('link', { name: 'فقرة الماء سر الحياة' })).toBeFocused();
  await page.reload();
  await expect(rows(page)).toHaveText(['فقرة الماء سر الحياة']);
});

test('keeps the text when the app is reloaded while writing', async ({ page }) => {
  await documentCreate(page);
  await blockAdd(page, 'فقرة');
  await page.getByRole('textbox', { name: 'النص' }).fill('نص لم يكتمل');
  await expect(page.getByText('محفوظ.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'النص' })).toHaveValue('نص لم يكتمل');
});

test('writes each kind of block', async ({ page }) => {
  await documentCreate(page);

  await blockAdd(page, 'عنوان');
  await page.getByRole('textbox', { name: 'نص العنوان' }).fill('دورة الماء');
  await page.getByRole('combobox', { name: 'مستوى العنوان' }).selectOption('عنوان فرعي');

  // Adding after a block continues writing without going back to the document.
  await page.getByRole('link', { name: 'أضف عنصرًا بعده' }).click();
  await typeChoose(page, 'قائمة');
  await page.getByRole('textbox', { name: 'عناصر القائمة' }).fill('التبخر\n\nالتكاثف\n');
  await page.getByRole('link', { name: 'أضف عنصرًا بعده' }).click();
  await typeChoose(page, 'إطار بارز');
  await page.getByRole('combobox', { name: 'نوع الإطار' }).selectOption('تعريف');
  await page.getByRole('textbox', { name: 'عنوان الإطار' }).fill('التبخر');
  await page.getByRole('textbox', { name: 'نص الإطار' }).fill('تحول السائل إلى غاز');
  await page.getByRole('link', { name: 'أضف عنصرًا بعده' }).click();
  await typeChoose(page, 'مساحة للإجابة');
  const lineCount = page.getByRole('textbox', { name: 'عدد الأسطر' });
  await lineCount.fill('٩٩');
  await expect(lineCount).toHaveAccessibleDescription('اكتب رقمًا من ١ إلى ٦٠.');
  await lineCount.fill('٦');
  await page.getByRole('link', { name: 'أضف عنصرًا بعده' }).click();
  await typeChoose(page, 'فاصل صفحة');

  await expect(page.getByRole('status').getByText('أُضيف فاصل صفحة.')).toBeVisible();
  await expect(rows(page)).toHaveText([
    'عنوان دورة الماء',
    'قائمة التبخر، التكاثف',
    'إطار بارز التبخر، تحول السائل إلى غاز',
    'مساحة للإجابة عدد الأسطر: ٦',
    'فاصل صفحة ',
  ]);
  await expectNoViolations(page);

  // One step back from the document is the list, however many blocks were added.
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'درس' })).toBeHidden();
});

test('fills a table whose fields are named after the column titles', async ({ page }) => {
  await documentCreate(page);
  await blockAdd(page, 'جدول');
  const firstRow = page.getByRole('group', { name: 'الصف ١' });
  await firstRow.getByRole('textbox', { name: 'العمود ١' }).fill('الكوكب');
  await firstRow.getByRole('textbox', { name: 'العمود ٢' }).fill('الترتيب');
  await page.getByRole('button', { name: 'أضف صفًا' }).click();
  await expect(page.getByRole('status').getByText('أُضيف الصف ٣.')).toBeVisible();

  const secondRow = page.getByRole('group', { name: 'الصف ٢' });
  await secondRow.getByRole('textbox', { name: 'الكوكب' }).fill('عطارد');
  await secondRow.getByRole('textbox', { name: 'الترتيب' }).fill('الأول');
  await page.getByRole('button', { name: 'احذف الصف ٣' }).click();
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await expect(rows(page)).toHaveText(['جدول ٢ × ٢: الكوكب، الترتيب، عطارد، الأول']);
});

test('moves a block, announces its place, and deletes it after confirmation', async ({ page }) => {
  await documentCreate(page);
  await paragraphAdd(page, 'الأولى');
  await paragraphAdd(page, 'الثانية');
  await paragraphAdd(page, 'الثالثة');

  await page.getByRole('link', { name: 'الثالثة' }).click();
  await page.getByRole('button', { name: 'انقل لأعلى' }).click();
  await expect(page.getByRole('status').getByText('نُقل. العنصر ٢ من ٣')).toBeVisible();
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await expect(rows(page)).toHaveText(['فقرة الأولى', 'فقرة الثالثة', 'فقرة الثانية']);

  await page.getByRole('link', { name: 'الأولى' }).click();
  await page.getByRole('button', { name: 'احذف العنصر' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'نعم، احذف' }).click();
  await expect(page.getByRole('status').getByText('حُذف العنصر.')).toBeVisible();
  await expect(rows(page)).toHaveText(['فقرة الثالثة', 'فقرة الثانية']);
});

test('adds an image only with a description, and shows it after a reload', async ({ page }) => {
  await documentCreate(page);
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await page.getByRole('link', { name: 'صورة' }).click();

  await page.getByRole('button', { name: 'أضف الصورة' }).click();
  await expect(page.getByText('اختر صورة أولًا.')).toBeVisible();
  const fileInput = page.getByLabel('اختر صورة');
  await fileInput.setInputFiles({
    name: 'broken.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not an image'),
  });
  await expect(page.getByText('تعذر فتح هذه الصورة.')).toBeVisible();

  await fileInput.setInputFiles('public/icons/pwa-192.png');
  await expect(page.getByText('اختيرت الصورة: pwa-192.png')).toBeVisible();
  await page.getByRole('button', { name: 'أضف الصورة' }).click();
  const altText = page.getByRole('textbox', { name: 'وصف الصورة' });
  await expect(altText).toBeFocused();
  await expectNoViolations(page);
  await altText.fill('كتاب مفتوح');
  await page.getByRole('button', { name: 'أضف الصورة' }).click();

  const image = page.getByRole('img', { name: 'كتاب مفتوح' });
  await expect(image).toBeVisible();
  await page.reload();
  await expect(image).toBeVisible();
  // Proves that the picture itself loads, which the Content-Security-Policy could prevent.
  await expect
    .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
    .toBe(192);

  await page.getByRole('link', { name: 'كتاب مفتوح' }).click();
  await page.getByRole('textbox', { name: 'وصف الصورة' }).fill('كتاب وبرايل');
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await expect(page.getByRole('img', { name: 'كتاب وبرايل' })).toBeVisible();
});

test('the editor screens fit a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await documentCreate(page);
  const contentWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await contentWidth()).toBeLessThanOrEqual(320);
  await blockAdd(page, 'جدول');
  await expect(page.getByRole('group', { name: 'الصف ١' })).toBeVisible();
  expect(await contentWidth()).toBeLessThanOrEqual(320);
});
