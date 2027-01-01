import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const TEXT = `سؤال ما عاصمة مصر؟
أ) الرباط
ب) القاهرة
الإجابة: ب
الدرجة: ٢
سؤال الشمس نجم الإجابة صواب
سؤال رتب الصلوات عنصر الفجر عنصر الظهر
سؤال عاصمة العراق فراغ`;

async function expectNoViolations(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

async function quickEntryOpen(page: Page): Promise<void> {
  await page.goto('./#/documents/new/exam');
  await page.getByRole('textbox', { name: 'العنوان' }).fill('امتحان');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await page.getByRole('link', { name: /إدخال سريع/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'إدخال سريع' })).toBeFocused();
}

const textField = (page: Page) => page.getByRole('textbox', { name: 'نص الأسئلة' });
const reviewButton = (page: Page) => page.getByRole('button', { name: 'راجع الأسئلة' });

test('turns one text into reviewed questions', async ({ page }) => {
  await quickEntryOpen(page);
  await reviewButton(page).click();
  await expect(textField(page)).toBeFocused();
  await expect(textField(page)).toHaveAccessibleDescription(/اكتب سؤالًا واحدًا على الأقل/);

  await textField(page).fill(TEXT);
  await page.getByText('كيف أكتب الأسئلة؟').click();
  await expectNoViolations(page);
  await reviewButton(page).click();
  await expect(page.getByRole('heading', { level: 1, name: 'مراجعة الأسئلة' })).toBeFocused();
  await expect(page.getByText('عدد الأسئلة: ٤، مجموع الدرجات: ٥')).toBeVisible();
  await expect(page.getByText('أسئلة بلا إجابة: ١')).toBeVisible();
  await expect(page.getByText('ب: القاهرة (الإجابة الصحيحة)')).toBeVisible();
  await expectNoViolations(page);

  await page.getByRole('link', { name: 'عدّل النص' }).click();
  await expect(textField(page)).toHaveValue(TEXT);
  await textField(page).fill(`${TEXT} الإجابة بغداد`);
  await reviewButton(page).click();
  await expect(page.getByText('لكل سؤال إجابة.')).toBeVisible();
  await page.getByRole('button', { name: 'أضف الكل إلى المستند' }).click();

  await expect(page.getByText('أُضيفت الأسئلة. عددها: ٤')).toBeVisible();
  await expect(page.getByRole('main').getByRole('listitem')).toHaveText([
    'سؤال ١: اختيار من متعدد، الدرجة: ٢ ما عاصمة مصر؟',
    'سؤال ٢: صواب وخطأ، الدرجة: ١ الشمس نجم',
    'سؤال ٣: ترتيب، الدرجة: ١ رتب الصلوات',
    'سؤال ٤: إكمال الفراغ، الدرجة: ١ عاصمة العراق ...',
  ]);

  // The text has done its work, so the next one starts empty.
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await page.getByRole('link', { name: /إدخال سريع/ }).click();
  await expect(textField(page)).toHaveValue('');
});

test('keeps the text when the app closes before it is added', async ({ page }) => {
  await quickEntryOpen(page);
  await textField(page).fill('سؤال لم يكتمل');
  await expect(page.getByText('محفوظ.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(textField(page)).toHaveValue('سؤال لم يكتمل');
  await page.getByRole('link', { name: 'رجوع' }).click();
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
  await expect(page.getByText('لديك نص محفوظ لم تُضف أسئلته بعد.')).toBeVisible();
});

test('quick entry fits a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await quickEntryOpen(page);
  const contentWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
  await textField(page).fill(TEXT);
  expect(await contentWidth()).toBeLessThanOrEqual(320);
  await reviewButton(page).click();
  await expect(page.getByRole('heading', { level: 1, name: 'مراجعة الأسئلة' })).toBeVisible();
  expect(await contentWidth()).toBeLessThanOrEqual(320);
});
