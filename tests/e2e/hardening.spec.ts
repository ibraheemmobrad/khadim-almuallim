import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { expectNoViolations } from './accessibility';
import { openAndWaitForOfflineReady } from './open-app.ts';
import {
  MORE_SUBJECT_CONTENTS,
  QUESTION_CONTENTS,
  sampleBackup,
  sampleExportOpen,
  SAMPLE_DOCUMENT_ID,
  SUBJECT_CONTENTS,
} from './sample-backup';

const DOCUMENT_PATH = `./#/documents/${SAMPLE_DOCUMENT_ID}`;
const GENERAL_CONTENTS = [
  { type: 'paragraph', text: 'فقرة' },
  { type: 'list', items: ['بند'], isOrdered: false },
  { type: 'table', rows: [['عمود'], ['خلية']], hasHeaderRow: true },
  { type: 'callout', tone: 'note', title: 'فائدة', text: 'نص' },
  { type: 'answerSpace', lineCount: 3 },
  { type: 'pageBreak' },
];
/** One block of every type, and a few more. */
const EVERY_CONTENT = [
  ...SUBJECT_CONTENTS,
  ...MORE_SUBJECT_CONTENTS,
  ...QUESTION_CONTENTS,
  ...GENERAL_CONTENTS,
];

const MAX_INITIAL_SCRIPT_BYTES = 150_000;
const MIN_TOUCH_SIZE = 44;

const outlineLinks = (page: Page) =>
  page.getByRole('region', { name: 'المحتوى' }).getByRole('listitem').getByRole('link');

async function expectFitsNarrowScreen(page: Page, screen: string): Promise<void> {
  const problems = await page.evaluate((minSize) => {
    const { scrollWidth, clientWidth } = document.documentElement;
    const small = [...document.querySelectorAll('button, input, select, textarea, summary, main a')]
      .map((control) => (control.closest('label') ?? control).getBoundingClientRect())
      // Rounding leaves some controls a fraction below the limit.
      .filter(({ width, height }) => width > 0 && Math.min(width, height) < minSize - 0.5).length;
    return { overflow: scrollWidth - clientWidth, small };
  }, MIN_TOUCH_SIZE);
  expect(problems, screen).toEqual({ overflow: 0, small: 0 });
}

/** The screen has a title, and every image on it is really drawn. */
async function expectComplete(page: Page): Promise<void> {
  await expect(page.locator('h1')).not.toBeEmpty();
  await expect
    .poll(() => page.evaluate(() => [...document.images].every((image) => image.naturalWidth > 0)))
    .toBe(true);
}

test('every kind of content opens and prints offline', async ({ page, context }) => {
  test.slow();
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('requestfailed', (request) => problems.push(request.url()));
  await openAndWaitForOfflineReady(page);
  await context.setOffline(true);
  await page.reload();

  await sampleExportOpen(page, sampleBackup({ contents: EVERY_CONTENT }));
  await expect(page.getByRole('region', { name: 'معاينة الورقة' })).toContainText('﴿٢٥٥﴾');
  await expectComplete(page);
  expect((await page.pdf()).length).toBeGreaterThan(10_000);
  for (const path of ['', '/details', '/design', '/answer-key', '/add', '/add/questions']) {
    await page.goto(`${DOCUMENT_PATH}${path}`);
    await expectComplete(page);
  }
  for (const path of ['profile', 'backup', 'settings', 'documents', 'documents/new/book']) {
    await page.goto(`./#/${path}`);
    await expectComplete(page);
  }
  expect(problems).toEqual([]);
});

// Each part has its own page, so that they run side by side.
const PART_COUNT = 4;
for (let part = 0; part < PART_COUNT; part += 1) {
  const contents = EVERY_CONTENT.filter((_, index) => index % PART_COUNT === part);
  test(`editors are accessible in dark mode on a 320px screen, part ${String(part + 1)}`, async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 640 });
    await sampleExportOpen(page, sampleBackup({ contents }));
    await page.goto(DOCUMENT_PATH);
    await expect(outlineLinks(page)).toHaveCount(contents.length);
    await expectNoViolations(page);
    await expectFitsNarrowScreen(page, 'document');
    for (const [index, { type }] of contents.entries()) {
      await outlineLinks(page).nth(index).click();
      await expect(page.getByRole('button', { name: 'تم', exact: true })).toBeVisible();
      await expectNoViolations(page);
      await expectFitsNarrowScreen(page, type);
      await page.getByRole('button', { name: 'تم', exact: true }).click();
      await expect(outlineLinks(page).nth(index)).toBeFocused();
    }
  });
}

test('text of twice the size never needs sideways scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.fontSize = '200%';
    });
  });
  await sampleExportOpen(page, sampleBackup());
  const screens = ['./#/', './#/documents', './#/settings', './#/backup', './#/profile'];
  const documentScreens = ['', '/details', '/design', '/add', '/add/questions', '/export'];
  for (const url of [...screens, ...documentScreens.map((path) => `${DOCUMENT_PATH}${path}`)]) {
    await page.goto(url);
    await expectComplete(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, url).toBe(0);
  }
});

test('a paper can be written with the keyboard alone', async ({ page }) => {
  /** Moves forward as a keyboard user does, until the control with this name has the focus. */
  async function focusNext(name: string): Promise<void> {
    for (let press = 0; press < 60; press += 1) {
      await page.keyboard.press('Tab');
      const focused = page.locator(':focus');
      const isFound = await focused.evaluate((element, expected) => {
        const labels = element instanceof HTMLInputElement ? [...(element.labels ?? [])] : [];
        const areaLabels = element instanceof HTMLTextAreaElement ? [...element.labels] : [];
        const names = [element, ...labels, ...areaLabels].map((item) => item.textContent.trim());
        return names.includes(expected);
      }, name);
      if (isFound) return;
    }
    throw new Error(`The keyboard never reached "${name}"`);
  }

  await page.goto('./');
  await expect(page.locator('h1')).toBeVisible();
  await focusNext('ملخص');
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toBeFocused();
  await focusNext('العنوان');
  await page.keyboard.type('ملخص الدرس');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'ملخص الدرس' })).toBeFocused();
  await focusNext('أضف محتوى');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'ماذا تضيف؟' })).toBeFocused();
  await focusNext('فقرة');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'فقرة' })).toBeFocused();
  await focusNext('النص');
  await page.keyboard.type('كتبته بلوحة المفاتيح.');
  await expect(page.getByText('محفوظ.', { exact: true })).toBeVisible();
  await focusNext('تم');
  await page.keyboard.press('Enter');
  await expect(outlineLinks(page)).toBeFocused();
  await expect(outlineLinks(page)).toContainText('كتبته بلوحة المفاتيح.');
});

test('a full storage is announced, and the text stays on the screen', async ({ page }) => {
  await sampleExportOpen(page, sampleBackup({ contents: [{ type: 'paragraph', text: 'قديم' }] }));
  await page.goto(DOCUMENT_PATH);
  await outlineLinks(page).click();
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('Full', 'QuotaExceededError');
    };
  });
  await page.getByRole('textbox', { name: 'النص' }).fill('نص جديد');
  await expect(page.getByText(/امتلأت|المساحة|مساحة/)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'النص' })).toHaveValue('نص جديد');
});

test('the scripts of the first screen stay within the budget', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const paths = [...html.matchAll(/(?:src|href)="[^"]*?(assets\/[^"]+\.js)"/g)].map(
    ([, path]) => path,
  );
  expect(paths).not.toHaveLength(0);
  const scripts = await Promise.all(paths.map((path) => readFile(`dist/${path ?? ''}`)));
  const size = scripts.reduce((sum, script) => sum + gzipSync(script).length, 0);
  expect(size).toBeLessThan(MAX_INITIAL_SCRIPT_BYTES);
});
