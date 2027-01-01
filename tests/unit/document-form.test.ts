import { expect, test } from 'vitest';
import { documentFormParse } from '@/features/documents/document-form';
import type { DocumentInput } from '@/shared/lib/schema';
import { wholeNumberParse } from '@/shared/lib/whole-number';

const EXAM: DocumentInput = {
  kind: 'exam',
  title: 'قديم',
  designKey: 'calm',
  details: { examDate: '2027-02-01', durationMinutes: 45, instructions: 'اقرأ جيدًا' },
};

function formData(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

test('reads numbers in Arabic, Persian and Western digits', () => {
  expect([' ٩٠ ', '۹۰', '90'].map(wholeNumberParse)).toEqual([90, 90, 90]);
  expect(wholeNumberParse('  ')).toBeNull();
  expect(wholeNumberParse('ساعة')).toBeNaN();
  expect(wholeNumberParse('1.5')).toBeNaN();
});

test('merges the form into the stored values', () => {
  const values = { title: ' نهائي ', subjectKey: 'science', durationMinutes: '٩٠', examDate: '' };
  expect(documentFormParse(formData(values), EXAM)).toMatchObject({
    isValid: true,
    input: {
      title: 'نهائي',
      subjectKey: 'science',
      designKey: 'calm',
      details: { durationMinutes: 90, examDate: null, instructions: 'اقرأ جيدًا' },
    },
  });
});

test('an empty optional number is allowed, and an empty period count means one', () => {
  expect(documentFormParse(formData({ durationMinutes: '' }), EXAM)).toMatchObject({
    input: { details: { durationMinutes: null } },
  });
  const lessonPlan: DocumentInput = { kind: 'lessonPlan', title: 'درس' };
  expect(documentFormParse(formData({ periodCount: '' }), lessonPlan)).toMatchObject({
    input: { details: { periodCount: 1 } },
  });
});

test('explains each invalid field, starting with the first', () => {
  const values = { title: ' ', gradeLabel: 'أ'.repeat(201), durationMinutes: '٩٩٩' };
  const result = documentFormParse(formData(values), EXAM);
  if (result.isValid) throw new Error('Expected errors');
  expect([...result.errors]).toEqual([
    ['title', 'اكتب عنوانًا للمستند.'],
    ['gradeLabel', 'النص أطول من المسموح. الحد ٢٠٠ حرفًا.'],
    ['durationMinutes', 'اكتب المدة رقمًا من ١ إلى ٦٠٠، أو اترك الحقل فارغًا.'],
  ]);
});
