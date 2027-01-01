import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

const NOW = '2026-03-05T12:00:00.000Z';
const STAMP = { createdAt: NOW, updatedAt: NOW };

export const SAMPLE_DOCUMENT_ID = '11111111-1111-4111-8111-111111111111';
const SECTION_ID = '22222222-2222-4222-8222-222222222222';
const IMAGE_ID = '33333333-3333-4333-8333-333333333333';
const LOGO_ID = '44444444-4444-4444-8444-444444444444';

/** Every kind of general block, over two pages. */
const CONTENTS = [
  { type: 'heading', text: 'مراحل دورة الماء', level: 1 },
  {
    type: 'paragraph',
    text: 'ينتقل الماء بين سطح الأرض والغلاف الجوي في حركة مستمرة لا تتوقف، وتحركها طاقة الشمس.',
  },
  { type: 'list', items: ['التبخر', 'التكاثف', 'الهطول'], isOrdered: true },
  {
    type: 'callout',
    tone: 'definition',
    title: 'التبخر',
    text: 'تحول الماء من الحالة السائلة إلى بخار.',
  },
  {
    type: 'table',
    rows: [
      ['المرحلة', 'ما يحدث'],
      ['التكاثف', 'يتحول البخار إلى قطرات'],
      ['الهطول', 'ينزل المطر أو الثلج'],
    ],
    hasHeaderRow: true,
  },
  { type: 'heading', text: 'صورة وتدريب', level: 1 },
  { type: 'image', assetId: IMAGE_ID, caption: 'شكل ١' },
  { type: 'pageBreak' },
  { type: 'heading', text: 'كلمات إنجليزية', level: 1 },
  { type: 'heading', text: 'اقرأ ثم أجب', level: 2 },
  { type: 'paragraph', text: 'Water changes from liquid to gas.' },
  { type: 'list', items: ['الشمس', 'البحر'], isOrdered: false },
  { type: 'answerSpace', lineCount: 4 },
  { type: 'paragraph', text: '' },
];

export function sampleBackup({ designKey = 'official' } = {}): string {
  const icon = {
    ...STAMP,
    mimeType: 'image/png',
    width: 192,
    height: 192,
    base64: readFileSync('public/icons/pwa-192.png').toString('base64'),
  };
  return JSON.stringify({
    app: 'khadim-almuallim',
    schemaVersion: 1,
    exportedAt: NOW,
    data: {
      documents: [
        {
          ...STAMP,
          id: SAMPLE_DOCUMENT_ID,
          kind: 'exam',
          title: 'امتحان دورة الماء',
          subjectKey: 'science',
          gradeLabel: 'الصف السادس',
          designKey,
          details: {
            examDate: '2026-03-05',
            durationMinutes: 45,
            instructions: 'اقرأ كل سؤال جيدًا قبل الإجابة.',
          },
        },
      ],
      sections: [
        { ...STAMP, id: SECTION_ID, documentId: SAMPLE_DOCUMENT_ID, title: '', position: 0 },
      ],
      blocks: CONTENTS.map((content, position) => ({
        ...STAMP,
        id: crypto.randomUUID(),
        documentId: SAMPLE_DOCUMENT_ID,
        sectionId: SECTION_ID,
        position,
        content,
      })),
      assets: [
        { ...icon, id: IMAGE_ID, documentId: SAMPLE_DOCUMENT_ID, altText: 'كتاب مفتوح' },
        { ...icon, id: LOGO_ID, documentId: null, altText: 'شعار الجهة' },
      ],
      profiles: [
        {
          ...STAMP,
          id: 'teacher',
          teacherName: 'أحمد السالم',
          schoolName: 'مدرسة النور',
          authorityName: 'وزارة التعليم',
          logoAssetId: LOGO_ID,
          defaultDesignKey: 'official',
          numeralSystem: 'arab',
          calendarSystem: 'hijriAndGregorian',
          lastBackupAt: null,
        },
      ],
    },
  });
}

/** Restores the sample through the real import, then opens its export screen. */
export async function sampleExportOpen(page: Page, backupText: string): Promise<void> {
  await page.goto('./#/backup');
  await page.getByLabel('اختر ملف النسخة').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backupText),
  });
  await page.getByRole('button', { name: 'ادمج مع الموجود' }).click();
  await page.getByText('تمت استعادة النسخة.').waitFor();
  await page.goto(`./#/documents/${SAMPLE_DOCUMENT_ID}/export`);
  await page.getByRole('button', { name: 'احفظ ملف PDF أو اطبع' }).waitFor();
}
