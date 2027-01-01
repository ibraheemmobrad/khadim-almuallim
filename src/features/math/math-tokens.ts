import { anyWord } from '@/shared/lib/arabic-pattern';
import { westernDigits } from '@/shared/lib/typed-number';

export const RELATIONS = ['=', '≠', '≈', '>', '<', '≥', '≤'] as const;
export const OPERATORS = ['+', '−', '±', '×', '÷'] as const;
export const POSTFIXES = ['²', '³', '%', '°'] as const;

export type Relation = (typeof RELATIONS)[number];
export type Operator = (typeof OPERATORS)[number];
export type Postfix = (typeof POSTFIXES)[number];

export type MathToken =
  | { type: 'number'; text: string }
  | { type: 'name'; text: string }
  /** Anything the app does not know. It is kept and printed as it is. */
  | { type: 'other'; text: string }
  | { type: 'relation'; symbol: Relation }
  | { type: 'operator'; symbol: Operator }
  | { type: 'postfix'; symbol: Postfix }
  | { type: 'root'; index: 2 | 3 }
  | { type: 'fraction' | 'wholeFraction' | 'power' | 'open' | 'close' };

type Phrase = readonly [token: MathToken, ...words: string[]];

const name = (text: string): MathToken => ({ type: 'name', text });
const number = (text: string): MathToken => ({ type: 'number', text });

// Longer phrases stand before the phrases that they begin with.
const PHRASES: readonly Phrase[] = [
  [{ type: 'relation', symbol: '≠' }, 'لا يساوي', 'لا تساوي'],
  [{ type: 'relation', symbol: '≥' }, 'أكبر من أو يساوي', 'أكبر من أو تساوي'],
  [
    { type: 'relation', symbol: '≤' },
    'أصغر من أو يساوي',
    'أصغر من أو تساوي',
    'أقل من أو يساوي',
    'أقل من أو تساوي',
  ],
  [{ type: 'relation', symbol: '≈' }, 'يساوي تقريبا', 'تساوي تقريبا', 'تقريبا يساوي'],
  [{ type: 'relation', symbol: '=' }, 'يساوي', 'تساوي'],
  [{ type: 'relation', symbol: '>' }, 'أكبر من'],
  [{ type: 'relation', symbol: '<' }, 'أصغر من', 'أقل من'],
  [{ type: 'operator', symbol: '±' }, 'زائد أو ناقص'],
  [{ type: 'operator', symbol: '+' }, 'زائد'],
  [{ type: 'operator', symbol: '−' }, 'ناقص', 'سالب'],
  [{ type: 'postfix', symbol: '%' }, 'في المئة', 'في المائة', 'بالمئة', 'بالمائة'],
  [{ type: 'operator', symbol: '×' }, 'مضروبا في', 'مضروب في', 'ضرب', 'في'],
  [{ type: 'operator', symbol: '÷' }, 'مقسوما على', 'مقسوم على', 'تقسيم', 'قسمة'],
  [{ type: 'wholeFraction' }, 'الكل على'],
  [{ type: 'fraction' }, 'على'],
  [{ type: 'postfix', symbol: '²' }, 'أس اثنان', 'أس اثنين', 'تربيع'],
  [{ type: 'postfix', symbol: '³' }, 'أس ثلاثة', 'تكعيب'],
  [{ type: 'postfix', symbol: '°' }, 'درجة'],
  [{ type: 'power' }, 'أس'],
  [
    { type: 'root', index: 3 },
    'الجذر التكعيبي للعدد',
    'الجذر التكعيبي ل',
    'الجذر التكعيبي',
    'جذر تكعيبي',
  ],
  [
    { type: 'root', index: 2 },
    'الجذر التربيعي للعدد',
    'الجذر التربيعي ل',
    'الجذر التربيعي',
    'جذر تربيعي',
    'جذر',
  ],
  [
    { type: 'close' },
    'أغلق القوس',
    'أغلق قوس',
    'إغلاق القوس',
    'إغلاق قوس',
    'نهاية القوس',
    'قوس مغلق',
  ],
  [{ type: 'open' }, 'افتح القوس', 'افتح قوس', 'فتح القوس', 'فتح قوس', 'قوس مفتوح', 'قوس'],
  [name('π'), 'باي'],
  [name('س'), 'سين'],
  [name('ص'), 'صاد'],
  [name('ع'), 'عين'],
  [name('ن'), 'نون'],
  [name('x'), 'إكس'],
  [name('y'), 'واي'],
  [number('0'), 'صفر'],
  [number('1'), 'واحد'],
  [number('2'), 'اثنان', 'اثنين'],
  [number('3'), 'ثلاثة', 'ثلاث'],
  [number('4'), 'أربعة', 'أربع'],
  [number('5'), 'خمسة', 'خمس'],
  [number('6'), 'ستة', 'ست'],
  [number('7'), 'سبعة', 'سبع'],
  [number('8'), 'ثمانية', 'ثماني'],
  [number('9'), 'تسعة', 'تسع'],
  [number('10'), 'عشرة', 'عشر'],
];

const WORDS = PHRASES.map(([token, ...words]) => ({
  token,
  pattern: new RegExp(`${anyWord(...words)}(?![\\p{L}\\p{M}])`, 'uy'),
}));

const SIGNS: Readonly<Record<string, MathToken>> = {
  '!=': { type: 'relation', symbol: '≠' },
  '>=': { type: 'relation', symbol: '≥' },
  '<=': { type: 'relation', symbol: '≤' },
  '+-': { type: 'operator', symbol: '±' },
  '-': { type: 'operator', symbol: '−' },
  '–': { type: 'operator', symbol: '−' },
  '*': { type: 'operator', symbol: '×' },
  '·': { type: 'operator', symbol: '×' },
  '/': { type: 'fraction' },
  '^': { type: 'power' },
  '√': { type: 'root', index: 2 },
  '∛': { type: 'root', index: 3 },
  '٪': { type: 'postfix', symbol: '%' },
  '(': { type: 'open' },
  '[': { type: 'open' },
  ')': { type: 'close' },
  ']': { type: 'close' },
  ...Object.fromEntries(RELATIONS.map((symbol) => [symbol, { type: 'relation', symbol }])),
  ...Object.fromEntries(OPERATORS.map((symbol) => [symbol, { type: 'operator', symbol }])),
  ...Object.fromEntries(POSTFIXES.map((symbol) => [symbol, { type: 'postfix', symbol }])),
};

const SPACES = /\s+/y;
const NUMBER = /\d+(?:[.,٫]\d+)?/y;
const SPOKEN_POINT = new RegExp(`(\\d)\\s+${anyWord('فاصلة')}\\s+(?=\\d)`, 'gu');
const LATIN_FUNCTION = /(?:sin|cos|tan|log|ln)(?![a-z])/iy;
const LATIN_LETTER = /\p{Script=Latin}/uy;
const ARABIC_WORD = /[\p{Script=Arabic}\p{M}\u0640]+/uy;

/** Splits one line, written in words, in signs or in both. Every character ends up in a token. */
export function mathTokensRead(line: string): MathToken[] {
  const text = westernDigits(line).replace(SPOKEN_POINT, '$1.');
  const tokens: MathToken[] = [];
  let position = 0;

  function take(pattern: RegExp): string | null {
    pattern.lastIndex = position;
    const match = pattern.exec(text)?.[0];
    if (!match) return null;
    position += match.length;
    return match;
  }

  function next(): MathToken {
    const digits = take(NUMBER);
    if (digits) return number(digits.replace(/[,٫]/, '.'));
    const phrase = WORDS.find(({ pattern }) => take(pattern) !== null);
    if (phrase) return phrase.token;
    const word = take(LATIN_FUNCTION) ?? take(LATIN_LETTER) ?? take(ARABIC_WORD);
    if (word) return name(word);
    for (const length of [2, 1]) {
      const sign = SIGNS[text.slice(position, position + length)];
      if (!sign) continue;
      position += length;
      return sign;
    }
    const [character = ''] = text.slice(position);
    position += character.length;
    return { type: 'other', text: character };
  }

  for (;;) {
    take(SPACES);
    if (position >= text.length) return tokens;
    const token = next();
    const previous = tokens.at(-1);
    // Words that follow each other are one name, such as "مساحة المربع".
    if (isLongName(token) && previous && isLongName(previous)) {
      tokens[tokens.length - 1] = name(`${previous.text} ${token.text}`);
    } else {
      tokens.push(token);
    }
  }
}

function isLongName(token: MathToken): token is Extract<MathToken, { type: 'name' }> {
  return token.type === 'name' && /^\p{Script=Arabic}{2}/u.test(token.text);
}
