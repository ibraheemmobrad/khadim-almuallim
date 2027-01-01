import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { sampleBackup, sampleExportOpen } from './sample-backup';

async function expectNoViolations(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

async function lessonCreate(page: Page): Promise<void> {
  await page.goto('./#/documents/new/lessonPlan');
  await page.getByRole('textbox', { name: 'العنوان' }).fill('درس الصلاة');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'عناصر الدرس' })).toBeFocused();
}

const part = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true });

test('writes a lesson plan, keeps it and prints only what is written', async ({ page }) => {
  await lessonCreate(page);
  await part(page, 'الأهداف').fill('- أن يعدّد الطالب الصلوات\n- أن يرتبها');
  await part(page, 'الواجب').fill('حفظ أوقات الصلوات');
  await expect(page.getByText('محفوظ.', { exact: true })).toBeVisible();
  await expectNoViolations(page);
  await page.reload();
  await expect(part(page, 'الواجب')).toHaveValue('حفظ أوقات الصلوات');
  await page.getByRole('button', { name: 'تم', exact: true }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'درس الصلاة' })).toBeFocused();
  await expect(page.getByRole('link', { name: /عناصر الدرس/ })).toContainText('المكتوب: ٢ من ٦');
  await expectNoViolations(page);

  // Changing the details must keep the parts.
  await page.getByRole('link', { name: /الوحدة والتاريخ/ }).click();
  await page.getByRole('textbox', { name: 'الوحدة' }).fill('العبادات');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await expect(page.getByRole('link', { name: /الوحدة والتاريخ/ })).toContainText('العبادات');

  await page.getByRole('link', { name: 'اطبع أو احفظ PDF' }).click();
  const paper = page.getByRole('region', { name: 'معاينة الورقة' });
  await expect(paper.getByRole('heading', { level: 3 })).toHaveText(['الأهداف', 'الواجب']);
  await expect(paper.getByRole('listitem')).toHaveText(['أن يعدّد الطالب الصلوات', 'أن يرتبها']);
  await expectNoViolations(page);
  await page.getByRole('link', { name: /عناصر من الدرس لم تُكتب/ }).click();
  await expect(part(page, 'التمهيد')).toBeVisible();
});

test('the names of the parts form one straight column in every design', async ({ page }) => {
  for (const designKey of ['official', 'calm', 'islamic', 'playful']) {
    const backup = JSON.parse(sampleBackup({ designKey })) as {
      data: { documents: object[] };
    };
    const details = { objectives: 'هدف', procedures: 'خطوة\nخطوة', homework: 'حل' };
    Object.assign(backup.data.documents[0] ?? {}, {
      kind: 'lessonPlan',
      details,
      updatedAt: new Date().toISOString(),
    });
    await sampleExportOpen(page, JSON.stringify(backup));
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator(`[data-design=${designKey}]`)).toBeVisible();
    const names = page.locator('.paper-part > h3');
    await expect(names).toHaveCount(3);
    const sizes = await names.evaluateAll((elements) =>
      elements.map((element) => {
        const name = element.getBoundingClientRect();
        const row = element.parentElement?.getBoundingClientRect();
        return { width: name.width, isFullHeight: Math.abs(name.height - (row?.height ?? 0)) < 1 };
      }),
    );
    expect(new Set(sizes.map(({ width }) => width)).size).toBe(1);
    expect(sizes.every(({ isFullHeight }) => isFullHeight)).toBe(true);
    await page.emulateMedia({ media: 'screen' });
  }
});

test('an empty lesson plan has nothing to print, and its screens fit 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await lessonCreate(page);
  const contentWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await contentWidth()).toBeLessThanOrEqual(320);
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await page.getByRole('link', { name: 'اطبع أو احفظ PDF' }).click();
  await expect(page.getByText('المستند فارغ، فلا شيء يُطبع بعد.')).toBeVisible();
  expect(await contentWidth()).toBeLessThanOrEqual(320);
});
