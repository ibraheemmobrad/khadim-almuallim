import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { sampleBackup, sampleExportOpen, SUBJECT_CONTENTS } from './sample-backup';

async function expectNoViolations(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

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
  await blockAdd(page, 'معادلة رياضية');
  const field = page.getByRole('textbox', { name: 'المعادلات' });
  await field.fill('س زائد ١ الكل على');
  await expect(page.getByText('في المعادلة جزء ناقص أو قوس غير مغلق.')).toBeVisible();
  const paper = await paperOpen(page);
  await page.getByRole('link', { name: /معادلة رياضية/ }).click();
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
  await sampleExportOpen(page, sampleBackup({ contents: SUBJECT_CONTENTS }));
  await expect(page.getByText('[الإخلاص: ١ - ٤]')).toBeVisible();
  await expectNoViolations(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
