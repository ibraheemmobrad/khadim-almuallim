import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function teacherNameSave(page: Page, name: string): Promise<void> {
  await page.goto('./#/profile');
  await page.getByRole('textbox', { name: 'اسم المعلم' }).fill(name);
  await page.getByRole('button', { name: 'احفظ' }).click();
  await expect(page.getByText('تم الحفظ.')).toBeVisible();
}

async function backupChoose(page: Page, content: string): Promise<void> {
  await page.getByLabel('اختر ملف النسخة').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(content),
  });
}

async function backupDownload(page: Page): Promise<string> {
  await page.goto('./#/backup');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'احفظ نسخة احتياطية' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^khadim-almuallim-backup-\d{4}-\d\d-\d\d\.json$/);
  await expect(page.getByText('بدأ تنزيل النسخة.')).toBeVisible();

  const chunks: Buffer[] = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

test('saved details are still there after a reload', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await teacherNameSave(page, 'أحمد السالم');
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'اسم المعلم' })).toHaveValue('أحمد السالم');
  // Includes violations of the Content-Security-Policy.
  expect(consoleErrors).toEqual([]);
});

test('explains a name that is too long and moves focus to it', async ({ page }) => {
  await page.goto('./#/profile');
  const schoolName = page.getByRole('textbox', { name: 'اسم المدرسة' });
  await schoolName.fill('م'.repeat(121));
  await page.getByRole('button', { name: 'احفظ' }).click();
  await expect(schoolName).toBeFocused();
  await expect(schoolName).toHaveAccessibleDescription(/الحد ١٢٠ حرفًا/);
});

test('export then import restores the same data', async ({ page }) => {
  await teacherNameSave(page, 'الاسم المحفوظ');
  const backup = await backupDownload(page);
  await teacherNameSave(page, 'اسم آخر');

  await page.goto('./#/backup');
  await backupChoose(page, backup);
  await page.getByRole('button', { name: 'استبدل كل الموجود' }).click();
  const confirmation = page.getByRole('dialog', { name: 'حذف الموجود واستبداله؟' });
  await expect(confirmation).toHaveAccessibleDescription(/لا يمكن التراجع/);
  await confirmation.getByRole('button', { name: 'نعم، احذف واستبدل' }).click();
  await expect(page.getByText('تمت استعادة النسخة.')).toBeVisible();

  await page.goto('./#/settings');
  await expect(page.getByRole('link', { name: 'بيانات المعلم' })).toContainText('الاسم المحفوظ');
  await expect(page.getByRole('link', { name: 'النسخ الاحتياطي' })).toContainText('آخر نسخة:');
});

test('merging keeps the details that were changed last', async ({ page }) => {
  await teacherNameSave(page, 'اسم قديم');
  const backup = await backupDownload(page);
  await teacherNameSave(page, 'اسم أحدث');

  await page.goto('./#/backup');
  await backupChoose(page, backup);
  await page.getByRole('button', { name: 'ادمج مع الموجود' }).click();
  await expect(page.getByText('تمت استعادة النسخة.')).toBeVisible();
  await page.goto('./#/settings');
  await expect(page.getByRole('link', { name: 'بيانات المعلم' })).toContainText('اسم أحدث');
});

test('the restore dialog is accessible, closes with Escape and returns focus', async ({ page }) => {
  await teacherNameSave(page, 'أحمد');
  const backup = await backupDownload(page);
  const fileInput = page.getByLabel('اختر ملف النسخة');
  await fileInput.focus();
  await backupChoose(page, backup);

  await expect(page.getByRole('dialog', { name: 'كيف تريد الاستعادة؟' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(fileInput).toBeFocused();
});

test('refuses a file that is not a backup', async ({ page }) => {
  await page.goto('./#/backup');
  await backupChoose(page, '{"hello": "world"}');
  await expect(page.getByRole('status').getByText('ليس نسخة احتياطية')).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
});
