import { expect, test } from 'vitest';
import { versesParse, versesText } from '@/features/documents/poetry';

const FIRST = { firstHalf: 'قف دون رأيك', secondHalf: 'إن الحياة عقيدة' };

test('reads each half from its own line', () => {
  expect(versesParse('قف دون رأيك\nإن الحياة عقيدة\nشطر\n')).toEqual([
    FIRST,
    { firstHalf: 'شطر', secondHalf: '' },
  ]);
});

test.each(['***', ' * ', '...', '…', '/', '\t', '     ', ' = '])(
  'reads both halves from a line that puts "%s" between them',
  (separator) => {
    expect(versesParse(`قف دون رأيك${separator}إن الحياة عقيدة`)).toEqual([FIRST]);
  },
);

test('verses survive being written as text and read again', () => {
  const verses = [FIRST, { firstHalf: 'وحيد', secondHalf: '' }, FIRST];
  expect(versesParse(versesText(verses))).toEqual(verses);
  expect(versesText([])).toBe('');
});
