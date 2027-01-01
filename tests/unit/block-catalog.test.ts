import { expect, test } from 'vitest';
import { BLOCK_TYPES, blockSummaryText, NEW_CONTENT } from '@/features/documents/block-catalog';
import {
  tableCellSet,
  tableColumnAdd,
  tableColumnDelete,
  tableRowAdd,
  tableRowDelete,
} from '@/features/documents/table';
import { BlockContentSchema } from '@/shared/lib/schema';

test('every new block is valid', () => {
  for (const type of BLOCK_TYPES) {
    if (type !== 'image')
      expect(BlockContentSchema.parse(NEW_CONTENT[type])).toMatchObject({ type });
  }
});

test('summarises blocks for the outline', () => {
  expect(blockSummaryText({ type: 'paragraph', text: ' نص ' })).toBe('نص');
  expect(blockSummaryText({ type: 'list', items: ['أ', 'ب'], isOrdered: true })).toBe('أ، ب');
  expect(blockSummaryText({ type: 'answerSpace', lineCount: 4 })).toBe('عدد الأسطر: ٤');
  const rows = [
    ['الكوكب', 'الترتيب'],
    ['عطارد', ''],
  ];
  expect(blockSummaryText({ type: 'table', rows, hasHeaderRow: true })).toBe(
    '٢ × ٢: الكوكب، الترتيب، عطارد',
  );
  expect(blockSummaryText(NEW_CONTENT.table)).toBe('');
});

test('edits a table without changing the original', () => {
  const rows = [
    ['أ', 'ب'],
    ['ج', 'د'],
  ];
  expect(tableCellSet(rows, 1, 0, 'جديد')).toEqual([
    ['أ', 'ب'],
    ['جديد', 'د'],
  ]);
  expect(tableRowAdd(rows)).toEqual([...rows, ['', '']]);
  expect(tableRowDelete(rows, 0)).toEqual([['ج', 'د']]);
  expect(tableColumnAdd(rows)).toEqual([
    ['أ', 'ب', ''],
    ['ج', 'د', ''],
  ]);
  expect(tableColumnDelete(rows)).toEqual([['أ'], ['ج']]);
  expect(rows[1]).toEqual(['ج', 'د']);
});
