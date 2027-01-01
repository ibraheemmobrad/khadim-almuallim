import { expect, test, type Page } from '@playwright/test';
import { expectNoViolations } from './accessibility';
import {
  sampleBackup,
  sampleExportOpen,
  MORE_SUBJECT_CONTENTS,
  SUBJECT_CONTENTS,
} from './sample-backup';

const saved = (page: Page) => page.getByText('محفوظ.', { exact: true });

async function blockAdd(page: Page, name: string): Promise<void> {
  await page.goto('./#/documents/new/freeform');
  await page.getByRole('textbox', { name: 'العنوان', exact: true }).fill('ورقة');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await page.getByRole('button', { name, exact: true }).click();
}

async function paperOpen(page: Page) {
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await page.getByRole('link', { name: 'اطبع أو احفظ PDF' }).click();
  return page.getByRole('region', { name: 'معاينة الورقة' });
}

test('chooses ayahs offline and prints them', async ({ page, context }) => {
  await page.goto('./');
  await expect(page.getByText('التطبيق جاهز للعمل بلا إنترنت')).toBeVisible();
  await context.setOffline(true);
  await blockAdd(page, 'آيات قرآنية');
  await page.getByRole('combobox', { name: 'السورة' }).selectOption({ label: '٢. البقرة' });
  await page.getByRole('textbox', { name: 'إلى الآية' }).fill('٢٥٦');
  await page.getByRole('textbox', { name: 'من الآية' }).fill('٢٥٥');
  await expect(saved(page)).toBeVisible();
  await expect(page.getByText('﴿٢٥٥﴾')).toBeVisible();
  await expectNoViolations(page);

  await page.getByRole('textbox', { name: 'إلى الآية' }).fill('٣٠٠');
  await expect(page.getByText('اكتب رقمًا من ٢٥٥ إلى ٢٨٦.')).toBeVisible();

  const paper = await paperOpen(page);
  await expect(paper.getByText('[البقرة: ٢٥٥ - ٢٥٦]')).toBeVisible();
  await expect(paper.getByText('﴿٢٥٦﴾')).toBeVisible();
});

test('writes an equation in words and warns about what is missing', async ({ page }) => {
  await blockAdd(page, 'معادلة');
  const field = page.getByRole('textbox', { name: 'المعادلات' });
  await field.fill('س زائد ١ الكل على');
  await expect(page.getByText('في المعادلة جزء ناقص أو قوس غير مغلق.')).toBeVisible();
  const paper = await paperOpen(page);
  await page.getByRole('link', { name: /معادلة/ }).click();
  await field.fill('س زائد ١ الكل على ٢ يساوي ٥');
  await expect(saved(page)).toBeVisible();
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  const spoken = 'كسر بسطه س زائد ١، ومقامه ٢، نهاية الكسر، يساوي ٥';
  await expect(paper.getByRole('img', { name: spoken })).toBeVisible();
  await expect(page.getByText('في المعادلة جزء ناقص أو قوس غير مغلق.')).toBeHidden();
});

test('writes verses by halves', async ({ page }) => {
  await blockAdd(page, 'أبيات شعر');
  await page.getByRole('textbox', { name: 'الأبيات' }).fill('شطر أول\nشطر ثان\nشطر وحيد');
  await expect(page.getByText('عدد الأبيات: ٢')).toBeVisible();
  await page.getByRole('textbox', { name: 'الشاعر' }).fill('المتنبي');
  await expect(saved(page)).toBeVisible();
  await expectNoViolations(page);
  const paper = await paperOpen(page);
  await expect(paper.getByText('شطر أول شطر ثان')).toBeVisible();
  await expect(page.getByText('أبيات بشطر واحد: ١')).toBeVisible();
});

test('a very long equation stays inside the paper', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const sum = Array.from({ length: 30 }, () => 'س^2').join(' + ');
  const expression = `(${sum}) / √(${sum})`;
  const contents = [{ type: 'equation', notation: 'mathematics', expression }];
  await sampleExportOpen(page, sampleBackup({ contents }));
  const line = page.getByRole('img', { name: /^كسر بسطه/ });
  await expect(line).toBeVisible();
  for (const media of ['screen', 'print'] as const) {
    await page.emulateMedia({ media });
    const overflow = await line.evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(overflow, media).toBeLessThanOrEqual(0);
  }
});

test('papers with subject blocks are accessible and fit a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await sampleExportOpen(
    page,
    sampleBackup({ contents: [...SUBJECT_CONTENTS, ...MORE_SUBJECT_CONTENTS] }),
  );
  await expect(page.getByText('[الإخلاص: ١ - ٤]')).toBeVisible();
  await expectNoViolations(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('writes a chemical equation and hears about a wrong symbol', async ({ page }) => {
  await blockAdd(page, 'معادلة');
  await page.getByRole('combobox', { name: 'نوع المعادلة' }).selectOption('كيميائية');
  const field = page.getByRole('textbox', { name: 'المعادلات' });
  await field.fill('2H2 زائد O2 ينتج 2h2O');
  await expect(page.getByText(/رموز ليست لعناصر معروفة: h\./)).toBeVisible();
  await field.fill('2H2 زائد O2 ينتج 2H2O');
  await expect(page.getByRole('img', { name: '2 H 2 زائد O 2 ينتج 2 H 2 O' })).toBeVisible();
  await expect(page.getByText(/رموز ليست/)).toBeHidden();
  await expect(saved(page)).toBeVisible();
  await expectNoViolations(page);
});

test('writes words with their meanings and finds the line without one', async ({ page }) => {
  await blockAdd(page, 'مفردات');
  await page.getByRole('textbox', { name: 'الكلمات ومعانيها' }).fill('book: كتاب\npen');
  await expect(page.getByText('عدد الأسطر: ٢، منها ناقصة: ١')).toBeVisible();
  await expect(saved(page)).toBeVisible();
  await expectNoViolations(page);
  const paper = await paperOpen(page);
  await expect(paper.getByText('book')).toHaveAttribute('lang', 'en');
  await expect(paper.getByRole('columnheader', { name: 'المعنى' })).toBeVisible();
  await expect(page.getByText('أسطر بلا نقطتين أو بلا نص بعدهما: ١')).toBeVisible();
});

test('code keeps its spaces and foreign text its direction', async ({ page }) => {
  await blockAdd(page, 'نص برمجي');
  const code = 'if a:\n    b = 1';
  await page.getByRole('textbox', { name: 'النص البرمجي' }).fill(code);
  await expect(saved(page)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'النص البرمجي' })).toHaveValue(code);
  const paper = await paperOpen(page);
  expect(await paper.locator('code').textContent()).toBe(code);
});

for (const [name, fields] of [
  ['حديث شريف', ['نص الحديث', 'الراوي', 'من أخرجه']],
  ['إعراب', ['الإعراب']],
  ['خط زمني', ['الأحداث']],
  ['خطوات حل', ['المسألة', 'الخطوات', 'الناتج']],
  ['تجربة علمية', ['اسم التجربة', 'الأدوات والمواد', 'الخطوات', 'الملاحظة', 'الاستنتاج']],
  ['نص بلغة أجنبية', ['النص']],
] as const) {
  test(`every field of ${name} is saved and printed`, async ({ page }) => {
    await blockAdd(page, name);
    const written = fields.map((_, index) => `سطر${String(index)}: تتمة`);
    for (const [index, field] of fields.entries()) {
      await page.getByRole('textbox', { name: field, exact: true }).fill(written[index] ?? '');
    }
    await expect(saved(page)).toBeVisible();
    await expectNoViolations(page);
    await page.reload();
    for (const [index, field] of fields.entries()) {
      const textbox = page.getByRole('textbox', { name: field, exact: true });
      await expect(textbox).toHaveValue(written[index] ?? '');
    }
    const paper = await paperOpen(page);
    for (const index of fields.keys()) {
      await expect(paper.getByText(`سطر${String(index)}`)).toBeVisible();
    }
    await expect(page.getByText('العنصر ١، ')).toBeHidden();
  });
}

test('arrows and root signs follow the direction of their equation', async ({ page }) => {
  const contents = [
    { type: 'equation', notation: 'chemistry', expression: 'Zn -> Cu\nماء ينتج بخار' },
    { type: 'equation', notation: 'mathematics', expression: '√x\n√س' },
  ];
  await sampleExportOpen(page, sampleBackup({ contents }));
  const isMirrored = (name: string) =>
    page
      .getByRole('img', { name, exact: true })
      .locator('svg')
      .evaluate((sign) => getComputedStyle(sign).transform.startsWith('matrix(-1'));
  expect(await isMirrored('Zn ينتج Cu')).toBe(false);
  expect(await isMirrored('ماء ينتج بخار')).toBe(true);
  expect(await isMirrored('جذر x')).toBe(false);
  expect(await isMirrored('جذر س')).toBe(true);
});
