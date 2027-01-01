import { expect, test } from 'vitest';
import { missingLessonParts, writtenLessonParts } from '@/features/documents/lesson';
import { lessonLines } from '@/features/paper/lesson-text';
import { backupLessonPartsAdd } from '@/shared/lib/lesson-parts-migration';
import { DocumentSchema, recordStampCreate } from '@/shared/lib/schema';

const plan = DocumentSchema.parse({
  ...recordStampCreate(),
  kind: 'lessonPlan',
  title: 'درس',
  details: { homework: 'حل التمارين', objectives: 'هدف', aids: '  ' },
});

test('tells which parts of a lesson are written, in printed order', () => {
  expect(writtenLessonParts(plan)).toEqual(['objectives', 'homework']);
  expect(missingLessonParts(plan)).toEqual(['aids', 'warmUp', 'procedures', 'assessment']);
  const exam = DocumentSchema.parse({ ...recordStampCreate(), kind: 'exam', title: 'امتحان' });
  expect([...writtenLessonParts(exam), ...missingLessonParts(exam)]).toEqual([]);
});

test('drops typed bullets and numbers, but not numbers that belong to the text', () => {
  expect(lessonLines('1- أول\n٢. ثان\n\n- ثالث\n1.5 متر\n10 دقائق للحوار')).toEqual([
    'أول',
    'ثان',
    'ثالث',
    '1.5 متر',
    '10 دقائق للحوار',
  ]);
});

test('adds the parts to lesson plans in older backups only', () => {
  const documents = [
    { kind: 'lessonPlan', details: { unitTitle: 'وحدة' } },
    { kind: 'exam', details: {} },
  ];
  expect(backupLessonPartsAdd({ documents, drafts: [] })).toEqual({
    documents: [
      {
        kind: 'lessonPlan',
        details: {
          unitTitle: 'وحدة',
          objectives: '',
          aids: '',
          warmUp: '',
          procedures: '',
          assessment: '',
          homework: '',
        },
      },
      { kind: 'exam', details: {} },
    ],
    drafts: [],
  });
  expect(backupLessonPartsAdd(null)).toBeNull();
});
