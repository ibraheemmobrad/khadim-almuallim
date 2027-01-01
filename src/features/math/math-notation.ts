import type { ProfileRecord } from '@/shared/lib/schema';
import { mathTokensRead } from './math-tokens';

const ARABIC_ZERO = '٠'.charCodeAt(0);

export interface MathNotation {
  direction: 'rtl' | 'ltr';
  /** Writes the digits of a number, and its point, as the notation does. */
  digits: (text: string) => string;
}

/** The notation of one line. A line without letters follows the lines around it. */
export function mathLineNotation(
  line: string,
  expression: string,
  numeralSystem: ProfileRecord['numeralSystem'],
): MathNotation {
  const hasName = mathTokensRead(line).some(({ type }) => type === 'name');
  return mathNotation(hasName ? line : expression, numeralSystem);
}

/**
 * Equations with Latin letters read from left to right with Western digits, as in textbooks.
 * Others follow the teacher's choice of digits, and those with Arabic letters always read from
 * right to left.
 */
export function mathNotation(
  expression: string,
  numeralSystem: ProfileRecord['numeralSystem'],
): MathNotation {
  const names = mathTokensRead(expression).filter((token) => token.type === 'name');
  const isLatin = names.some(({ text }) => /\p{Script=Latin}/u.test(text));
  const isArabic = names.some(({ text }) => /\p{Script=Arabic}/u.test(text));
  const hasArabicDigits = numeralSystem === 'arab' && !isLatin;
  return {
    direction: !isLatin && (hasArabicDigits || isArabic) ? 'rtl' : 'ltr',
    digits: (text) =>
      hasArabicDigits
        ? text
            .replace('.', '٫')
            .replace(/\d/g, (digit) => String.fromCharCode(ARABIC_ZERO + Number(digit)))
        : text,
  };
}
