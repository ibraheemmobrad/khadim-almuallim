const ARABIC_ZERO = '٠'.charCodeAt(0);
const PERSIAN_ZERO = '۰'.charCodeAt(0);

/** Turns Arabic and Persian digits into the Western ones that JavaScript can read. */
export function westernDigits(text: string): string {
  return text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - ARABIC_ZERO))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - PERSIAN_ZERO));
}

/**
 * Reads a typed whole number in Arabic, Persian or Western digits. Returns null for an empty text
 * and NaN for anything else, so that validation can refuse it.
 */
export function wholeNumberParse(text: string): number | null {
  const digits = westernDigits(text);
  if (digits === '') return null;
  return /^\d+$/.test(digits) ? Number(digits) : Number.NaN;
}

/** Like wholeNumberParse, and also accepts a fraction after any of the usual separators. */
export function decimalNumberParse(text: string): number | null {
  const digits = westernDigits(text).replace(/[٫،,]/, '.');
  if (digits === '') return null;
  return /^\d+(\.\d+)?$/.test(digits) ? Number(digits) : Number.NaN;
}
