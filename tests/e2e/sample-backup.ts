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

/** Every kind of question. */
export const QUESTION_CONTENTS = [
  {
    type: 'multipleChoice',
    prompt: 'ما أكبر كواكب المجموعة الشمسية؟',
    options: ['الأرض', 'المشتري', 'المريخ', 'عطارد'],
    correctOptionIndex: 1,
    marks: 2,
  },
  {
    type: 'multipleChoice',
    prompt: 'ما الذي يسبب تعاقب الليل والنهار؟',
    options: ['دوران الأرض حول نفسها', 'دوران الأرض حول الشمس', 'دوران القمر حول الأرض'],
    correctOptionIndex: 0,
    marks: 2,
  },
  { type: 'trueFalse', statement: 'الشمس نجم.', isTrue: true, marks: 1 },
  { type: 'trueFalse', statement: 'القمر مضيء بذاته.', isTrue: false, marks: 1 },
  {
    type: 'fillBlank',
    text: 'تدور الأرض حول ... في مدة ... يومًا.',
    answers: ['الشمس', '٣٦٥'],
    marks: 2,
  },
  {
    type: 'matching',
    prompt: '',
    pairs: [
      { left: 'عطارد', right: 'أقرب الكواكب إلى الشمس' },
      { left: 'زحل', right: 'له حلقات واضحة' },
      { left: 'المريخ', right: 'الكوكب الأحمر' },
    ],
    marks: 3,
  },
  {
    type: 'ordering',
    prompt: 'رتّب الكواكب من الأقرب إلى الشمس:',
    items: ['عطارد', 'الزهرة', 'الأرض'],
    marks: 1.5,
  },
  { type: 'passage', title: 'المذنبات', text: 'المذنب جرم صغير من الجليد والغبار.' },
  {
    type: 'essay',
    prompt: 'كيف يتكون ذيل المذنب؟',
    modelAnswer: 'تسخّن الشمس الجليد فيتبخر وينطلق معه الغبار.',
    lineCount: 3,
    marks: 2.5,
  },
  {
    type: 'multipleChoice',
    prompt: 'Which planet is red?',
    options: ['Mars', 'Venus', 'Earth'],
    correctOptionIndex: 0,
    marks: 1,
  },
];

interface SampleOptions {
  designKey?: string;
  contents?: readonly object[];
}

export function sampleBackup({
  designKey = 'official',
  contents = CONTENTS,
}: SampleOptions = {}): string {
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
      blocks: contents.map((content, position) => ({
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

/** A book of a preface, two written chapters and an empty one. */
export function sampleBookBackup(
  designKey: string,
  prefaceContents: readonly object[] = [{ type: 'paragraph', text: 'هذا كتاب عن الكسور.' }],
): string {
  const backup = JSON.parse(sampleBackup({ designKey, contents: [] })) as {
    data: { documents: object[]; sections: object[]; blocks: object[] };
  };
  const chapters = [
    { title: 'المقدمة', contents: prefaceContents },
    {
      title: 'جمع الكسور',
      contents: [
        { type: 'heading', text: 'المقامات المتساوية', level: 1 },
        { type: 'paragraph', text: 'نجمع البسط ونبقي المقام كما هو.' },
        { type: 'callout', tone: 'note', title: 'تذكر', text: 'اختصر الناتج إن أمكن.' },
      ],
    },
    {
      title: 'طرح الكسور',
      contents: [
        { type: 'paragraph', text: 'نطرح البسط ونبقي المقام كما هو.' },
        { type: 'trueFalse', statement: 'نطرح المقامات أيضًا.', isTrue: false, marks: 0 },
      ],
    },
    { title: '', contents: [] },
  ];
  Object.assign(backup.data.documents[0] ?? {}, {
    kind: 'book',
    title: 'الكسور للمبتدئين',
    subjectKey: 'mathematics',
    details: {
      subtitle: 'شرح وتدريبات',
      authorName: 'تأليف أحمد السالم',
      edition: 'الطبعة الأولى',
    },
  });
  backup.data.sections = [];
  for (const [position, { title, contents }] of chapters.entries()) {
    const section = { ...STAMP, id: crypto.randomUUID(), documentId: SAMPLE_DOCUMENT_ID };
    backup.data.sections.push({ ...section, title, position });
    backup.data.blocks.push(
      ...contents.map((content, blockPosition) => ({
        ...section,
        id: crypto.randomUUID(),
        sectionId: section.id,
        position: blockPosition,
        content,
      })),
    );
  }
  return JSON.stringify(backup);
}

/** Everything that serves one subject: ayahs, equations and verses. */
export const SUBJECT_CONTENTS = [
  { type: 'heading', text: 'آيات للتلاوة', level: 1 },
  { type: 'quranVerses', surahNumber: 2, firstAyah: 255, lastAyah: 256 },
  { type: 'quranVerses', surahNumber: 112, firstAyah: 1, lastAyah: 4 },
  { type: 'heading', text: 'معادلات', level: 1 },
  {
    type: 'equation',
    notation: 'mathematics',
    expression: [
      'س تربيع زائد ٣ على ٤ يساوي ١٢',
      'س = (−ب ± √(ب² − 4 أ ج)) / (2 أ)',
      'الجذر التكعيبي ٨ أصغر من ٣',
      '٢ × ((١/٢) + (١/٤)) = ١٫٥',
    ].join('\n'),
  },
  {
    type: 'equation',
    notation: 'mathematics',
    expression: 'x = (−b ± √(b² − 4 a c)) / (2 a)\n(x + 1)^2 >= 10 أس ناقص ٣',
  },
  { type: 'heading', text: 'من شعر المتنبي', level: 1 },
  {
    type: 'poetry',
    poet: 'المتنبي',
    verses: [
      { firstHalf: 'على قدر أهل العزم تأتي العزائم', secondHalf: 'وتأتي على قدر الكرام المكارم' },
      { firstHalf: 'وتعظم في عين الصغير صغارها', secondHalf: 'وتصغر في عين العظيم العظائم' },
    ],
  },
];

/** The blocks that are written as lines or in several fields. */
export const MORE_SUBJECT_CONTENTS = [
  {
    type: 'hadith',
    narrator: 'عن عمر بن الخطاب رضي الله عنه',
    text: 'إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى',
    source: 'متفق عليه',
  },
  {
    type: 'grammarAnalysis',
    rows: [
      { word: 'العلمُ', analysis: 'مبتدأ مرفوع، وعلامة رفعه الضمة الظاهرة على آخره.' },
      { word: 'نورٌ', analysis: 'خبر مرفوع، وعلامة رفعه الضمة الظاهرة على آخره.' },
    ],
  },
  {
    type: 'timeline',
    events: [
      { date: '١ هـ', description: 'الهجرة النبوية' },
      { date: '٢ هـ', description: 'غزوة بدر' },
      { date: '٨ هـ', description: 'فتح مكة' },
    ],
  },
  {
    type: 'solutionSteps',
    problem: 'أوجد قيمة س: ٢س + ٣ = ١١',
    steps: ['نطرح ٣ من الطرفين: ٢س = ٨', 'نقسم الطرفين على ٢'],
    answer: 'س = ٤',
  },
  {
    type: 'equation',
    notation: 'chemistry',
    expression: [
      'CaCO3(s) ينتج [حرارة] CaO(s) + CO2(g)',
      'N2 + 3H2 تفاعل عكسي 2NH3',
      'Zn + Cu^2+ -> Zn^2+ + Cu',
      'هيدروجين + أكسجين ينتج ماء',
    ].join('\n'),
  },
  {
    type: 'experiment',
    title: 'تبخر الماء',
    materials: ['كأس زجاجي', 'ماء'],
    steps: ['نضع الماء في الكأس', 'نتركه تحت الشمس يومًا'],
    observation: 'نقص مستوى الماء.',
    conclusion: 'يتحول الماء إلى بخار بالحرارة.',
  },
  {
    type: 'vocabulary',
    languageCode: 'en',
    entries: [
      { term: 'water', meaning: 'ماء' },
      { term: 'to evaporate', meaning: 'يتبخر' },
    ],
  },
  {
    type: 'foreignText',
    languageCode: 'en',
    text: 'The sun warms the sea.\nWater rises into the air, and then it rains.',
  },
  {
    type: 'code',
    languageName: 'Python',
    code: 'for day in range(3):\n    if day > 0:\n        print("Hello", day)',
  },
];
