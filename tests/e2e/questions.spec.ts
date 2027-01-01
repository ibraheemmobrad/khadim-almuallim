import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { QUESTION_CONTENTS, sampleBackup, sampleExportOpen } from './sample-backup';

async function expectNoViolations(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

async function examCreate(page: Page): Promise<void> {
  await page.goto('./#/documents/new/exam');
  await page.getByRole('textbox', { name: 'العنوان' }).fill('امتحان');
  await page.getByRole('button', { name: 'أنشئ المستند' }).click();
  await page.getByRole('link', { name: 'أضف محتوى' }).click();
}

const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true });
const answer = (page: Page) => page.getByRole('combobox', { name: 'الإجابة الصحيحة' });

test('writes choice questions one after another and adds up the marks', async ({ page }) => {
  await examCreate(page);
  await page.getByRole('button', { name: 'اختيار من متعدد' }).click();
  await field(page, 'نص السؤال').fill('ما عاصمة مصر؟');
  await field(page, 'الخيار أ').fill('الرباط');
  await field(page, 'الخيار ب').fill('القاهرة');
  await page.getByRole('button', { name: 'احذف الخيار الأخير' }).click();
  await expect(page.getByRole('status').getByText('حُذف الخيار د.')).toBeVisible();
  await field(page, 'الخيار ج').fill('بغداد');
  await answer(page).selectOption('ب: القاهرة');
  await field(page, 'الدرجة').fill('عشرة');
  await expect(field(page, 'الدرجة')).toHaveAccessibleDescription(/اكتب رقمًا من ٠ إلى ١٠٠٠/);
  await field(page, 'الدرجة').fill('٢٫٥');
  await expectNoViolations(page);

  // The next question starts empty, but with the same size and marks.
  await page.getByRole('button', { name: 'أضف سؤالًا من النوع نفسه' }).click();
  await expect(field(page, 'نص السؤال')).toHaveValue('');
  await expect(page.getByRole('heading', { level: 1, name: 'اختيار من متعدد' })).toBeFocused();
  await expect(field(page, 'الخيار د')).toBeHidden();
  await expect(field(page, 'الدرجة')).toHaveValue('2.5');
  await field(page, 'نص السؤال').fill('ما عاصمة العراق؟');
  await page.getByRole('button', { name: 'تم', exact: true }).click();

  await expect(page.getByText('عدد الأسئلة: ٢، مجموع الدرجات: ٥')).toBeVisible();
  await expect(page.getByRole('main').getByRole('listitem')).toHaveText([
    'سؤال ١: اختيار من متعدد، الدرجة: ٢٫٥ ما عاصمة مصر؟',
    'سؤال ٢: اختيار من متعدد، الدرجة: ٢٫٥ ما عاصمة العراق؟',
  ]);
  await page.getByRole('link', { name: /سؤال ١/ }).click();
  await expect(answer(page)).toHaveValue('1');
});

test('adds blanks with a button and asks for each answer', async ({ page }) => {
  await examCreate(page);
  await page.getByRole('button', { name: 'إكمال الفراغ' }).click();
  await field(page, 'الجملة').fill('عاصمة مصر');
  await page.getByRole('button', { name: 'أضف فراغًا' }).click();
  await expect(page.getByRole('status').getByText('أُضيف فراغ. عدد الفراغات: ١')).toBeVisible();
  await expect(field(page, 'الجملة')).toHaveValue('عاصمة مصر ... ');
  await field(page, 'إجابة الفراغ ١').fill('القاهرة');
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await page.getByRole('link', { name: /إكمال الفراغ/ }).click();
  await expect(field(page, 'إجابة الفراغ ١')).toHaveValue('القاهرة');
});

test('writes matching, ordering, essay and true or false questions', async ({ page }) => {
  await examCreate(page);
  await page.getByRole('button', { name: 'توصيل' }).click();
  await page.getByRole('button', { name: 'احذف الزوج ٣' }).click();
  const firstPair = page.getByRole('group', { name: 'الزوج ١' });
  await firstPair.getByRole('textbox', { name: 'العبارة' }).fill('مصر');
  await firstPair.getByRole('textbox', { name: 'ما يناسبها' }).fill('القاهرة');
  await expectNoViolations(page);

  const addNext = async (typeName: string) => {
    await page.getByRole('link', { name: 'أضف عنصرًا بعده' }).click();
    await page.getByRole('button', { name: typeName }).click();
  };
  await addNext('ترتيب');
  await field(page, 'العناصر بترتيبها الصحيح').fill('الفجر\nالظهر\n\nالعصر');
  await addNext('سؤال مقالي');
  await field(page, 'نص السؤال').fill('اشرح');
  await field(page, 'عدد أسطر الإجابة').fill('٧');
  await addNext('صواب وخطأ');
  await field(page, 'العبارة').fill('الشمس نجم');
  await answer(page).selectOption('صواب');
  await page.getByRole('button', { name: 'تم', exact: true }).click();

  await expect(page.getByRole('main').getByRole('listitem')).toHaveText([
    'سؤال ١: توصيل، الدرجة: ١ مصر، القاهرة',
    'سؤال ٢: ترتيب، الدرجة: ١ الفجر، الظهر، العصر',
    'سؤال ٣: سؤال مقالي، الدرجة: ١ اشرح',
    'سؤال ٤: صواب وخطأ، الدرجة: ١ الشمس نجم',
  ]);
});

test('the student paper never shows an answer, and the key shows them all', async ({ page }) => {
  await sampleExportOpen(page, sampleBackup({ contents: QUESTION_CONTENTS }));
  await expect(page.getByText('لا ملاحظات. الورقة جاهزة.')).toBeVisible();
  const paper = page.getByRole('region', { name: 'معاينة الورقة' });
  await expect(paper.getByText('اختر الإجابة الصحيحة:')).toHaveCount(1);
  await expect(paper.getByText('١٦', { exact: true })).toBeVisible();
  await expect(paper).not.toContainText('الإجابة: ');
  await expect(paper).not.toContainText('تسخّن الشمس الجليد');
  await expectNoViolations(page);

  await page.getByRole('link', { name: 'نموذج الإجابة' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'نموذج الإجابة' })).toBeFocused();
  await expect(page).toHaveTitle('نموذج إجابة امتحان دورة الماء');
  for (const text of [
    'الإجابة: ب) المشتري',
    'الإجابة: خطأ',
    'الإجابة: الشمس، ٣٦٥',
    'الإجابة: ١. عطارد ٢. الزهرة ٣. الأرض',
    'الإجابة: تسخّن الشمس الجليد فيتبخر وينطلق معه الغبار.',
    'الإجابة: A) Mars',
  ]) {
    await expect(paper.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(paper.getByText('9. Which planet is red? (1)')).toHaveAttribute('dir', 'ltr');
  await expect(paper.getByText('اسم الطالب:')).toBeHidden();
  await expectNoViolations(page);
});

test('the question screens fit a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await sampleExportOpen(page, sampleBackup({ contents: QUESTION_CONTENTS }));
  const contentWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await contentWidth()).toBeLessThanOrEqual(320);
  await examCreate(page);
  expect(await contentWidth()).toBeLessThanOrEqual(320);
  await page.getByRole('button', { name: 'توصيل' }).click();
  await expect(page.getByRole('group', { name: 'الزوج ١' })).toBeVisible();
  expect(await contentWidth()).toBeLessThanOrEqual(320);
});
