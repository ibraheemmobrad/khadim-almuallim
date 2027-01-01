import { westernDigits } from '@/shared/lib/typed-number';

const OPTIONAL_MARKS = '[\\u064B-\\u0652\\u0640]*';

// Letters that people and dictation write in more than one way.
const LETTER_VARIANTS: Readonly<Record<string, string>> = {
  ا: '[اأإآ]',
  أ: '[اأإآ]',
  إ: '[اأإآ]',
  آ: '[اأإآ]',
  ة: '[ةه]',
  ه: '[ةه]',
  ي: '[يى]',
  ى: '[يى]',
  ' ': '\\s+',
};

/** Source of a pattern for any of the given words, with or without vowel marks and hamzas. */
export function anyWord(...words: string[]): string {
  const sources = words.map((word) =>
    Array.from(word, (letter) => (LETTER_VARIANTS[letter] ?? letter) + OPTIONAL_MARKS).join(''),
  );
  return `(?:${sources.join('|')})`;
}

/** The text without the differences that do not matter when two answers are compared. */
export function comparableText(text: string): string {
  return westernDigits(text)
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\s.،؛:]+$/, '')
    .replace(/\s+/g, ' ');
}
