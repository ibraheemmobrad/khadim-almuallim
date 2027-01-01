import { decimalNumberParse } from '@/shared/lib/typed-number';
import { anyWord, comparableText } from '@/shared/lib/arabic-pattern';

/** Reading of single lines for the question parser: what kind of line it is, and what it says. */

const WORD_END = '(?=[\\s:،,.؟?/()\\-–]|$)';
const SEPARATORS = '[\\s:،.\\-–/]*';
const DIGITS = '[0-9٠-٩۰-۹]';

const MAX_MARKS = 1000;
const NUMBER_WORDS = [
  ['نصف', 0.5],
  ['واحد', 1],
  ['واحدة', 1],
  ['اثنان', 2],
  ['اثنين', 2],
  ['ثلاث', 3],
  ['ثلاثة', 3],
  ['أربع', 4],
  ['أربعة', 4],
  ['خمس', 5],
  ['خمسة', 5],
  ['ست', 6],
  ['ستة', 6],
  ['سبع', 7],
  ['سبعة', 7],
  ['ثمان', 8],
  ['ثماني', 8],
  ['ثمانية', 8],
  ['تسع', 9],
  ['تسعة', 9],
  ['عشر', 10],
  ['عشرة', 10],
] as const;
const NUMBER_BY_WORD = new Map<string, number>(
  NUMBER_WORDS.map(([word, value]) => [comparableText(word), value]),
);

const ORDINALS = [
  'الأول',
  'الثاني',
  'الثالث',
  'الرابع',
  'الخامس',
  'السادس',
  'السابع',
  'الثامن',
  'التاسع',
  'العاشر',
];
const SPOKEN_LETTERS = ['ألف', 'باء', 'جيم', 'دال', 'هاء', 'واو'];
const OPTION_LETTERS = ['ابجدهو', 'abcdef'];

function pattern(source: string): RegExp {
  return new RegExp(source, 'iu');
}

/** Place of an option named by its letter or its order, such as ب، باء، الثاني or B. */
function namedIndex(name: string): number {
  const word = comparableText(name);
  if (word === '') return -1;
  const candidates = [
    ...OPTION_LETTERS.map((letters) => (word.length === 1 ? letters.indexOf(word) : -1)),
    SPOKEN_LETTERS.map(comparableText).indexOf(word),
    ORDINALS.map(comparableText).indexOf(word),
  ];
  return candidates.find((index) => index >= 0) ?? -1;
}

// Marks

const MARKS_WORD = anyWord('درجات', 'درجة', 'الدرجات', 'الدرجة', 'marks', 'mark');
const TWO_MARKS = pattern(`^${anyWord('درجتان', 'درجتين')}$`);
const MARKS_TEXT = pattern(`^(?:${MARKS_WORD}\\s*:?\\s*)?(\\S*)(?:\\s*${MARKS_WORD})?$`);
const ENDING_BRACKETS = /\s*[([]([^()[\]]*)[)\]]\s*$/;

/** Reads marks such as "الدرجة: ٢", "٣ درجات" or "درجتان". Returns null for any other text. */
export function marksRead(text: string): number | null {
  const trimmed = text.replace(/[()[\]]/g, ' ').trim();
  if (TWO_MARKS.test(trimmed)) return 2;
  if (!pattern(MARKS_WORD).test(trimmed)) return null;
  const amount = MARKS_TEXT.exec(trimmed)?.[1];
  if (amount === undefined) return null;
  if (amount === '') return pattern(`^${anyWord('درجة')}$`).test(trimmed) ? 1 : null;
  const marks = NUMBER_BY_WORD.get(comparableText(amount)) ?? decimalNumberParse(amount);
  return marks !== null && marks <= MAX_MARKS ? marks : null;
}

// Answers

const ANSWER_LINE = pattern(
  `^(?:${anyWord('الإجابات', 'الإجابة', 'الجواب')}(?:\\s+${anyWord('الصحيحة', 'الصحيح', 'النموذجية', 'هي', 'هو')}${WORD_END})*${WORD_END}\\s*[:\\-–/]?|${anyWord('إجابة', 'جواب', 'الحل', 'answer', 'ans')}\\s*:|ج\\s*[:/])\\s*(.*)$`,
);
const TRUE_WORDS = new Set(
  ['صواب', 'صح', 'صحيح', 'صحيحة', 'العبارة صحيحة', 'true', '✓', '✔', '✅'].map(comparableText),
);
const FALSE_WORDS = new Set(
  ['خطأ', 'غلط', 'خاطئة', 'خاطئ', 'العبارة خاطئة', 'false', '✗', '✘', '❌'].map(comparableText),
);

/** The answer on a line such as "الإجابة: القاهرة", or null for any other line. */
export function answerRead(line: string): string | null {
  return ANSWER_LINE.exec(line)?.[1] ?? null;
}

export function verdictRead(text: string): boolean | null {
  const word = comparableText(text);
  if (TRUE_WORDS.has(word)) return true;
  return FALSE_WORDS.has(word) ? false : null;
}

/** Finds the option that an answer names by its text, letter or order. Returns -1 when none fits. */
export function optionFind(answer: string, options: string[]): number {
  const wanted = comparableText(answer);
  const byText = options.map(comparableText).indexOf(wanted);
  if (byText >= 0) return byText;
  const named = wanted.replace(pattern(`^${anyWord('الخيار', 'خيار', 'option')}\\s+`), '');
  const [name = ''] = named.replace(/^\(/, '').split(/[\s).\-–:]/);
  const index = namedIndex(name);
  return index < options.length ? index : -1;
}

/** What the brackets at the end of a sentence add to it. */
export interface EndingNotes {
  text: string;
  marks: number | null;
  /** The answer, as in "الشمس نجم (صواب)". */
  verdict: boolean | null;
  /** True for empty brackets, where a student would write true or false. */
  hasEmptyBrackets: boolean;
}

export function endingNotesRead(line: string): EndingNotes {
  const notes: EndingNotes = { text: line, marks: null, verdict: null, hasEmptyBrackets: false };
  const signMatch = /\s*([✓✔✅✗✘❌])\s*$/u.exec(notes.text);
  if (signMatch?.[1]) {
    notes.verdict = verdictRead(signMatch[1]);
    notes.text = notes.text.slice(0, signMatch.index);
  }
  for (;;) {
    const match = ENDING_BRACKETS.exec(notes.text);
    if (!match) return notes;
    const inner = (match[1] ?? '').trim();
    const marks = marksRead(inner);
    const verdict = verdictRead(inner);
    if (marks !== null) notes.marks = marks;
    else if (verdict !== null) notes.verdict = verdict;
    else if (inner === '') notes.hasEmptyBrackets = true;
    else return notes;
    notes.text = notes.text.slice(0, match.index);
  }
}

/** Removes brackets that hold only dots, which some papers leave for true or false. */
export function dottedBracketsRemove(text: string): string {
  return text.replace(/\s*[([][\s.…_]*[)\]]\s*$/, '');
}

const TRUE_OR_FALSE = pattern(
  `^(?:${anyWord('صواب', 'صح', 'true')})\\s+(?:${anyWord('أم', 'أو', 'or')}\\s+|و\\s*)(?:${anyWord('خطأ', 'غلط', 'false')})${WORD_END}[\\s:؟?،.\\-–]*`,
);

/** The statement after words such as "صواب أم خطأ:", or null when the line lacks them. */
export function statementRead(line: string): string | null {
  const match = TRUE_OR_FALSE.exec(line);
  return match ? line.slice(match[0].length) : null;
}

// Options, pairs and items

export interface OptionLine {
  text: string;
  isCorrect: boolean;
}

const SHORT_ANSWER = /^ج\s*[:/]/;
const LETTER_LABEL = '\\(?([أابجدهوa-f])ـ?\\s*[).\\-–:]';
const OPTION_LINE = pattern(`^${LETTER_LABEL}\\s*(.*)$`);
const SPOKEN_OPTION = pattern(`^${anyWord('الخيار', 'خيار', 'الاختيار')}\\s*:?\\s+(.+)$`);
const CORRECT_SIGN = pattern(
  `^\\*\\s*|\\s*(?:\\*|[✓✔✅]|[([]\\s*${anyWord('صحيحة', 'صحيح', 'صح', 'الإجابة الصحيحة', 'الإجابة')}\\s*[)\\]])\\s*$`,
);

/** The text after a letter that serves as a number, such as "ب- عرّف الذرة". */
export function letteredTextRead(line: string): string | null {
  return OPTION_LINE.exec(line)?.[2] ?? null;
}

/** Reads the text of an option, and whether the teacher marked it as the correct one. */
export function optionTextRead(text: string): OptionLine {
  const withoutSign = text.replace(CORRECT_SIGN, '').trim();
  return { text: withoutSign, isCorrect: withoutSign !== text.trim() };
}

/**
 * Reads "ب) القاهرة" or the spoken "خيار القاهرة". The first option must be called أ, because
 * other letters before it mean something else, such as a question numbered with letters.
 */
export function optionRead(line: string, optionCount: number): OptionLine | null {
  // "ج:" is also short for the answer, so it is an option only after the second one.
  if (SHORT_ANSWER.test(line) && optionCount !== 2) return null;
  const isStarred = /^\*\S/.test(line);
  const match = OPTION_LINE.exec(isStarred ? line.slice(1) : line);
  if (match) {
    const index = namedIndex(match[1] ?? '');
    if (optionCount === 0 ? index !== 0 : index === 0) return null;
    const option = optionTextRead(match[2] ?? '');
    return { ...option, isCorrect: option.isCorrect || isStarred };
  }
  const spoken = SPOKEN_OPTION.exec(line)?.[1];
  if (spoken === undefined) return null;
  const [name = '', ...rest] = spoken.split(/\s+/);
  const isNamed = rest.length > 0 && namedIndex(name) === optionCount;
  return optionTextRead(isNamed ? rest.join(' ') : spoken);
}

const PAIR_SEPARATORS = [
  /\s*[=←→]\s*/,
  pattern(`\\s+${anyWord('يقابله', 'يقابلها', 'تقابله', 'تقابلها', 'يناسبه', 'يناسبها')}\\s+`),
  /\s+[-–]\s+/,
];
const PAIR_LABEL = pattern(`^${anyWord('الزوج', 'زوج')}\\s+`);

/** Reads "مصر = القاهرة" or the spoken "زوج مصر يقابلها القاهرة". */
export function pairRead(line: string): { left: string; right: string } | null {
  const text = line.replace(PAIR_LABEL, '').replace(NUMBER_LABEL, '');
  for (const separator of PAIR_SEPARATORS) {
    const match = separator.exec(text);
    if (!match) continue;
    const left = text.slice(0, match.index).trim();
    const right = text.slice(match.index + match[0].length).trim();
    if (left !== '' && right !== '') return { left, right };
  }
  return null;
}

const ITEM_LINE = pattern(`^${anyWord('العنصر', 'عنصر')}\\s*:?\\s+(.+)$`);

export function itemRead(line: string): string | null {
  return ITEM_LINE.exec(line)?.[1] ?? null;
}

export function bulletRead(line: string): string | null {
  return /^[-–•▪*]\s+(.+)$/.exec(line)?.[1] ?? null;
}

// Questions and headings

// A number directly followed by its sign and a space, or by a sign and anything but a number, so
// that sums such as "12 - 5" are left alone.
const NUMBER_LABEL = pattern(
  `^\\(?${DIGITS}{1,3}(?:[).\\-–:/](?=\\s|$)|\\s*[).\\-–:/]+\\s*(?=[^\\s0-9٠-٩۰-۹]))\\s*`,
);
const SHORT_LABEL = pattern(`^(?:[سq]\\s*${DIGITS}{1,3}[/:.)\\-–]|[سq]\\s*[:/])\\s*`);
const SECTION_LABEL = pattern(
  `^(${anyWord('أولا', 'ثانيا', 'ثالثا', 'رابعا', 'خامسا', 'سادسا', 'سابعا', 'ثامنا')})\\s*[:\\-–.،/]\\s*`,
);
const QUESTION_WORD = `${anyWord('السؤال', 'سؤال', 'question')}${WORD_END}`;
const ORDINAL_QUESTION = pattern(
  `^(${anyWord('السؤال')}\\s+${anyWord(...ORDINALS, 'الحادي', 'الأخير')}(?:\\s+${anyWord('عشر')})?)${WORD_END}${SEPARATORS}`,
);
const WORD_LABEL = pattern(
  `^${QUESTION_WORD}(?:\\s+${anyWord('التالي', 'جديد', 'آخر', 'رقم')}${WORD_END})?${SEPARATORS}`,
);

export interface QuestionStart {
  text: string;
  /** Words that can also name a part of an exam, such as "السؤال الأول". */
  sectionLabel: string;
}

/** Reads the beginning of a question: a number, "س١:", "سؤال" or "السؤال الأول". */
export function questionStartRead(line: string, expectedNumber: number): QuestionStart | null {
  for (const sectionPattern of [ORDINAL_QUESTION, SECTION_LABEL]) {
    const match = sectionPattern.exec(line);
    if (match) return { text: line.slice(match[0].length), sectionLabel: match[1] ?? '' };
  }
  for (const label of [NUMBER_LABEL, SHORT_LABEL]) {
    const match = label.exec(line);
    if (match) return { text: line.slice(match[0].length), sectionLabel: '' };
  }
  const wordMatch = WORD_LABEL.exec(line);
  if (!wordMatch) return null;
  const text = line.slice(wordMatch[0].length);
  // Dictation gives no sign after the number, so only the number that comes next is a label.
  const spokenNumber = pattern(`^${DIGITS}{1,3}(?=\\s|$)`).exec(text)?.[0];
  const isLabel = spokenNumber !== undefined && decimalNumberParse(spokenNumber) === expectedNumber;
  const withoutLabel = isLabel ? text.slice(spokenNumber.length) : text.replace(NUMBER_LABEL, '');
  return { text: withoutLabel.trim(), sectionLabel: '' };
}

const HEADING_LINE = pattern(`^${anyWord('عنوان', 'العنوان')}\\s*[:\\-–]\\s*(.+)$`);
const INSTRUCTION_VERB = pattern(
  `^${anyWord('اختر', 'اختاري', 'ضع', 'ضعي', 'أكمل', 'أكملي', 'املأ', 'أجب', 'أجيبي', 'اكتب', 'بين', 'choose', 'complete', 'fill', 'answer', 'write')}${WORD_END}[^:؟?]*:?$`,
);
const INSTRUCTION_OBJECT = pattern(
  anyWord(
    'الآتي',
    'يأتي',
    'التالي',
    'يلي',
    'الصحيح',
    'المناسب',
    'الفراغ',
    'العبارات',
    'الأسئلة',
    'صواب',
    'صح',
    'following',
    'correct',
    'blank',
  ),
);

export function headingRead(line: string): string | null {
  return HEADING_LINE.exec(line)?.[1] ?? null;
}

/** True for instructions that stand above several questions, such as "أجب عن الأسئلة الآتية:". */
export function isInstruction(line: string): boolean {
  return (
    statementRead(line) === '' || (INSTRUCTION_VERB.test(line) && INSTRUCTION_OBJECT.test(line))
  );
}

export function isChoiceInstruction(line: string): boolean {
  return pattern(`^${anyWord('اختر', 'اختاري', 'choose')}`).test(line);
}

/** True for instructions to answer with true or false. */
export function isVerdictInstruction(line: string): boolean {
  return pattern(
    `${anyWord('صواب', 'صح', 'true', '✓')}\\S*\\s.*${anyWord('خطأ', 'غلط', 'false', '✗')}`,
  ).test(line);
}

export function isOrderingPrompt(line: string): boolean {
  return pattern(`^${anyWord('رتب', 'رتبي', 'order', 'arrange')}${WORD_END}`).test(line);
}

export function isMatchingPrompt(line: string): boolean {
  return pattern(`^${anyWord('صل', 'صلي', 'وصل', 'طابق', 'match')}${WORD_END}`).test(line);
}

// Splitting

const NOT_AFTER_LINK_WORD = `(?<!(?:^|\\s)${anyWord('اختر', 'اختاري', 'حدد', 'اكتب', 'ما', 'هو', 'هي', 'عن', 'من', 'في', 'كل', 'هذا', 'أي', 'على', 'عند', 'إلى', 'ضع')})`;

function splitBefore(text: string, keyword: string): string[] {
  return text.split(pattern(`${NOT_AFTER_LINK_WORD}\\s+(?=${keyword})`)).map((part) => part.trim());
}

const SPOKEN_OPTION_WORD = `${anyWord('الخيار', 'خيار')}${WORD_END}`;
const SPOKEN_ANSWER = `${anyWord('الإجابة', 'الجواب')}${WORD_END}`;
const SPOKEN_MARKS = `${anyWord('الدرجة', 'درجة')}\\s*:?\\s*(?:${DIGITS}|${anyWord(...NUMBER_WORDS.map(([word]) => word))}${WORD_END})`;

/** Splits what was dictated in one breath at the words that separate its parts. */
function dictationSplit(line: string): string[] {
  return splitBefore(line, QUESTION_WORD).flatMap((question) => {
    const [body = '', ...answers] = splitBefore(question, SPOKEN_ANSWER);
    const promptStart = WORD_LABEL.exec(body)?.[0].length ?? 0;
    const prompt = body.slice(promptStart);
    const keywords: string[] = [];
    // These words are common in science questions, so they separate only where they make sense.
    if (isOrderingPrompt(prompt)) keywords.push(`${anyWord('عنصر')}${WORD_END}`);
    if (isMatchingPrompt(prompt)) keywords.push(`${anyWord('زوج')}${WORD_END}`);
    // One option alone is an ordinary word of the sentence.
    const spokenOptions = body.split(pattern(`\\s+(?=${SPOKEN_OPTION_WORD})`));
    const bodyParts = spokenOptions.length > 2 ? spokenOptions : [body];
    const spokenBlank = pattern(`(?<!${anyWord('في')})(\\s)${anyWord('فراغ')}(?=[\\s.،]|$)`);
    const blanks = new RegExp(spokenBlank.source, 'giu');
    return [
      ...bodyParts
        .flatMap((part) =>
          keywords.length > 0 ? splitBefore(part, `(?:${keywords.join('|')})`) : [part],
        )
        .map((part) => part.replace(blanks, '$1...')),
      ...answers,
    ].flatMap((part) => splitBefore(part, SPOKEN_MARKS));
  });
}

/** Splits options written beside each other, such as "أ) الأرض ب) المريخ". */
function optionsSplit(line: string): string[] {
  const label = new RegExp(`(?:^|\\s)\\*?${LETTER_LABEL}`, 'giu');
  const cuts: number[] = [];
  let expectedIndex: number | null = null;
  for (const match of line.matchAll(label)) {
    const index = namedIndex(match[1] ?? '');
    const isFirst = expectedIndex === null && (index === 0 || match.index === 0);
    if (!isFirst && index !== expectedIndex) continue;
    cuts.push(match.index);
    expectedIndex = index + 1;
  }
  // Two letters inside a sentence are more likely to be names, such as those of points.
  const minimum = cuts[0] === 0 ? 2 : 3;
  if (cuts.length < minimum) return [line];
  return [0, ...cuts]
    .map((start, place) => line.slice(start, cuts[place]).trim())
    .filter((part) => part !== '');
}

/** The lines of a text, with everything that deserves its own line on its own line. */
export function questionLinesSplit(text: string): string[] {
  return text
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .split(/\r?\n/)
    .flatMap((rawLine) => {
      const line = rawLine.trim();
      const parts = WORD_LABEL.test(line) ? dictationSplit(line) : [line];
      return parts
        .flatMap((part) => splitBefore(part, `${anyWord('الإجابة', 'الجواب', 'answer')}\\s*:`))
        .flatMap(optionsSplit);
    });
}
