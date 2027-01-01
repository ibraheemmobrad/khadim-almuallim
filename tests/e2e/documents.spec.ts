import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function examCreate(page: Page, title: string): Promise<void> {
  await page.goto('./');
  await page.getByRole('link', { name: 'امتحان', exact: true }).click();
  await page.getByRole('textbox', { name: 'العنوان' }).fill(title);
  await page.getByRole('combobox', { name: 'المادة' }).selectOption('العلوم');
  await page.getByRole('textbox', { name: 'الصف' }).fill('الصف السادس');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeFocused();
}

async function optionsOpen(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'خيارات المستند' }).click();
}

test('a new document is listed, described and kept after a reload', async ({ page }) => {
  await examCreate(page, 'امتحان الفصل الأول');
  await page.goto('./#/documents');
  const row = page.getByRole('link', { name: 'امتحان الفصل الأول' });
  await expect(row).toContainText('امتحان، العلوم، الصف السادس');
  await page.reload();
  await expect(row).toBeVisible();

  // The home screen offers it again, and the next document starts with the same subject and grade.
  await page.getByRole('link', { name: 'الرئيسية' }).click();
  await expect(page.getByRole('heading', { name: 'آخر ما عملت عليه' })).toBeVisible();
  await page.getByRole('link', { name: 'ملخص', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'المادة' })).toHaveValue('science');
  await expect(page.getByRole('textbox', { name: 'الصف' })).toHaveValue('الصف السادس');
});

test('asks for a title before creating', async ({ page }) => {
  await page.goto('./#/documents/new/book');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  const title = page.getByRole('textbox', { name: 'العنوان' });
  await expect(title).toBeFocused();
  await expect(title).toHaveAccessibleDescription(/اكتب عنوانًا للمستند/);
});

test('asks for the name of a subject that is not listed', async ({ page }) => {
  await page.goto('./#/documents/new/freeform');
  await expect(page.getByRole('textbox', { name: 'اسم المادة' })).toBeHidden();
  await page.getByRole('combobox', { name: 'المادة' }).selectOption('مادة أخرى');
  await page.getByRole('textbox', { name: 'اسم المادة' }).fill('الفلك');
  await page.getByRole('textbox', { name: 'العنوان' }).fill('الكواكب');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await expect(page.getByText('مستند حر، الفلك')).toBeVisible();
});

test('edits the details of a document and announces the save', async ({ page }) => {
  await examCreate(page, 'امتحان');
  await optionsOpen(page);
  await page.getByRole('link', { name: 'عدّل التفاصيل' }).click();
  await page.getByRole('textbox', { name: 'العنوان' }).fill('امتحان نهائي');
  await page.getByRole('textbox', { name: 'مدة الامتحان بالدقائق' }).fill('٩٠');
  await page.getByRole('button', { name: 'احفظ' }).click();

  await expect(page.getByRole('status').getByText('تم الحفظ.')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'امتحان نهائي' })).toBeFocused();
  await optionsOpen(page);
  await page.getByRole('link', { name: 'عدّل التفاصيل' }).click();
  await expect(page.getByRole('textbox', { name: 'مدة الامتحان بالدقائق' })).toHaveValue('90');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('copies a document, then deletes the copy only after confirmation', async ({ page }) => {
  await examCreate(page, 'امتحان');
  await optionsOpen(page);
  await page.getByRole('button', { name: 'أنشئ نسخة منه' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'امتحان (نسخة)' })).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const deleteButton = page.getByRole('button', { name: 'احذف المستند' });
  await optionsOpen(page);
  await deleteButton.click();
  await page.getByRole('dialog').getByRole('button', { name: 'إلغاء' }).click();
  await expect(page.getByRole('button', { name: 'خيارات المستند' })).toBeFocused();

  await optionsOpen(page);
  await deleteButton.click();
  await page.getByRole('dialog').getByRole('button', { name: 'نعم، احذف' }).click();
  await expect(page.getByRole('status').getByText('حُذف المستند.')).toBeVisible();

  await page.getByRole('link', { name: 'مستنداتي' }).click();
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1);
});

test('the home tab always leads home after deleting from the list', async ({ page }) => {
  await examCreate(page, 'امتحان');
  await page.goto('./');
  await page.getByRole('link', { name: 'مستنداتي' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'مستنداتي' })).toBeFocused();
  await page.getByRole('main').getByRole('link', { name: 'امتحان' }).click();
  await optionsOpen(page);
  await page.getByRole('button', { name: 'احذف المستند' }).click();
  await page.getByRole('button', { name: 'نعم، احذف' }).click();
  await expect(page.getByText('لا توجد مستندات بعد.')).toBeVisible();
  await page.getByRole('link', { name: 'الرئيسية' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'خادم المعلم' })).toBeVisible();
});
