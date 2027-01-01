import type { BlockContent } from '@/shared/lib/schema';
import { comparableText } from '@/shared/lib/arabic-pattern';
import { blankCount, type QuestionContent, type QuestionType } from './question';
import {
  answerRead,
  bulletRead,
  dottedBracketsRemove,
  endingNotesRead,
  headingRead,
  isChoiceInstruction,
  isInstruction,
  isMatchingPrompt,
  isOrderingPrompt,
  isVerdictInstruction,
  itemRead,
  letteredTextRead,
  marksRead,
  optionFind,
  optionRead,
  optionTextRead,
  pairRead,
  questionLinesSplit,
  questionStartRead,
  statementRead,
  verdictRead,
  type OptionLine,
} from './question-lines';

type HeadingContent = Extract<BlockContent, { type: 'heading' }>;

export interface ParsedEntry {
  content: QuestionContent | HeadingContent;
  /** An answer that fits none of the question's choices. It is shown, so that nothing vanishes. */
  unusedAnswer: string;
}

export interface QuestionDefaults {
  marks: Record<QuestionType, number>;
  essayLineCount: number;
}

type QuestionLabel = 'bullet' | 'letter' | 'other';

/** A question whose lines are still being read. */
interface OpenQuestion {
  sectionLabel: string;
  /** The next bullet or letter then starts another question, and is not an option of this one. */
  label: QuestionLabel;
  lines: string[];
  /** The same lines with the marks in them, in case they turn out to be a heading. */
  fullLines: string[];
  options: OptionLine[];
  pairs: { left: string; right: string }[];
  items: string[];
  answers: string[];
  marks: number | null;
  isTrueFalse: boolean;
}

const QUESTION_END = /[؟?]\s*$/;
const MIN_PLAIN_OPTIONS = 2;

/**
 * Turns plain text, typed or pasted or dictated, into questions. Lines that carry a label are
 * added to the question above them, and the type follows from what the question ended up with.
 * Text that fits nothing stays in the question, so the teacher always finds it.
 */
export function questionsParse(text: string, defaults: QuestionDefaults): ParsedEntry[] {
  const reader = new QuestionReader(defaults);
  for (const line of questionLinesSplit(text)) reader.read(line);
  return reader.finish();
}

class QuestionReader {
  readonly #defaults: QuestionDefaults;
  readonly #entries: ParsedEntry[] = [];
  #open: OpenQuestion | null = null;
  #questionCount = 0;
  #isVerdictSection = false;
  #isAfterGap = false;

  constructor(defaults: QuestionDefaults) {
    this.#defaults = defaults;
  }

  finish(): ParsedEntry[] {
    this.#close();
    return this.#entries;
  }

  read(line: string): void {
    const isSeparated = this.#isAfterGap;
    this.#isAfterGap = line === '';
    if (line === '') return;

    const heading = headingRead(line);
    if (heading !== null) {
      this.#close();
      this.#headingAdd(heading);
      return;
    }
    const open = this.#open;
    if (open && labelledLineAdd(open, line)) return;

    const bullet = bulletRead(line);
    const questionStart = questionStartRead(line, this.#questionCount + (open ? 2 : 1));
    if (bullet !== null) this.#start(bullet, { label: 'bullet' });
    else if (questionStart) {
      this.#start(questionStart.text, { sectionLabel: questionStart.sectionLabel });
    } else if (!open || startsQuestion(open, line, isSeparated, this.#isVerdictSection)) {
      // Without a question above it, a letter is the number of a question.
      const lettered = letteredTextRead(line);
      this.#start(lettered ?? line, lettered === null ? {} : { label: 'letter' });
    } else plainLineAdd(open, line);
  }

  #start(
    firstLine: string,
    { sectionLabel = '', label = 'other' }: { sectionLabel?: string; label?: QuestionLabel },
  ): void {
    this.#close();
    this.#open = { ...newQuestion(), sectionLabel, label };
    promptAdd(this.#open, firstLine);
  }

  #close(): void {
    const closing = this.#open;
    this.#open = null;
    if (!closing) return;
    const heading = sectionHeading(closing);
    if (heading !== null) this.#headingAdd(heading);
    else if (!isEmptyQuestion(closing)) {
      this.#questionCount += 1;
      this.#entries.push(questionEntry(closing, this.#isVerdictSection, this.#defaults));
    }
  }

  #headingAdd(text: string): void {
    this.#isVerdictSection = isVerdictInstruction(text);
    this.#entries.push({ content: { type: 'heading', text, level: 1 }, unusedAnswer: '' });
  }
}

function newQuestion(): OpenQuestion {
  return {
    sectionLabel: '',
    label: 'other',
    lines: [],
    fullLines: [],
    options: [],
    pairs: [],
    items: [],
    answers: [],
    marks: null,
    isTrueFalse: false,
  };
}

function promptAdd(question: OpenQuestion, line: string): void {
  if (line !== '') question.fullLines.push(line);
  const statement = statementRead(line);
  // Words such as "صواب أم خطأ" with nothing after them are kept: they are instructions.
  const isLabelled = statement !== null && statement !== '';
  const notes = endingNotesRead(isLabelled ? statement : line);
  if (isLabelled || notes.hasEmptyBrackets) question.isTrueFalse = true;
  if (notes.marks !== null) question.marks = notes.marks;
  if (notes.verdict !== null) question.answers.push(notes.verdict ? 'صواب' : 'خطأ');
  const text = notes.text.trim();
  if (text !== '') question.lines.push(text);
}

function hasParts({ options, pairs, items, answers }: OpenQuestion): boolean {
  return options.length + pairs.length + items.length + answers.length > 0;
}

function isEmptyQuestion(question: OpenQuestion): boolean {
  return question.lines.length === 0 && !hasParts(question);
}

function isInstructionOnly(question: OpenQuestion): boolean {
  const [line] = question.lines;
  return (
    line !== undefined && question.lines.length === 1 && !hasParts(question) && isInstruction(line)
  );
}

/** The text of a heading when the lines turned out to name a part of the exam. */
function sectionHeading(question: OpenQuestion): string | null {
  const { sectionLabel, fullLines } = question;
  const isPartName = isEmptyQuestion(question) && sectionLabel !== '';
  if (!isPartName && !isInstructionOnly(question)) return null;
  const text = fullLines.join(' ');
  return [sectionLabel, text].filter((part) => part !== '').join(': ');
}

/** Adds an option, answer, pair, item or marks. Returns false for a line that is none of these. */
function labelledLineAdd(question: OpenQuestion, line: string): boolean {
  const [prompt = ''] = question.lines;

  const marks = marksRead(line);
  if (marks !== null) {
    question.marks = marks;
    question.fullLines.push(line);
    return true;
  }
  const canHaveOptions = !isInstructionOnly(question) || isChoiceInstruction(prompt);
  const option =
    canHaveOptions && question.label !== 'letter' && question.lines.length > 0
      ? optionRead(line, question.options.length)
      : null;
  if (option) {
    question.options.push(option);
    return true;
  }
  const answer = answerRead(line);
  if (answer !== null) {
    question.answers.push(answer.trim());
    return true;
  }
  const pair = isMatchingPrompt(prompt) ? pairRead(line) : null;
  if (pair) {
    question.pairs.push(pair);
    return true;
  }
  const bullet = bulletRead(line);
  if (isOrderingPrompt(prompt)) {
    const item = itemRead(line) ?? bullet;
    if (item === null) return false;
    question.items.push(item);
    return true;
  }
  if (
    bullet === null ||
    question.label === 'bullet' ||
    !canHaveOptions ||
    question.lines.length === 0
  ) {
    return false;
  }
  question.options.push(optionTextRead(bullet));
  return true;
}

/** Decides whether a line without any label begins a question or continues the one above it. */
function startsQuestion(
  question: OpenQuestion,
  line: string,
  isSeparated: boolean,
  isVerdictSection: boolean,
): boolean {
  if (isEmptyQuestion(question) || question.answers.at(-1) === '') return false;
  if (isSeparated || isInstructionOnly(question)) return true;
  if (question.label === 'letter' && letteredTextRead(line) !== null) return true;
  if (question.options.length + question.pairs.length + question.answers.length > 0) return true;
  if (question.isTrueFalse || isVerdictSection) return true;
  const previous = question.lines.at(-1) ?? '';
  return (
    (QUESTION_END.test(previous) && QUESTION_END.test(line)) ||
    (blankCount(previous) > 0 && blankCount(line) > 0)
  );
}

function plainLineAdd(question: OpenQuestion, line: string): void {
  const { answers, lines, items } = question;
  // The answer follows its label on the next line.
  if (answers.at(-1) === '') answers[answers.length - 1] = line;
  else if (isOrderingPrompt(lines[0] ?? '')) items.push(line);
  // Perhaps an option, whose signs are read once it is known to be one.
  else if (QUESTION_END.test(lines[0] ?? '')) lines.push(line);
  else promptAdd(question, line);
}

/** Lines under a question mark are its options when there are several of them. */
function plainOptionsRead(question: OpenQuestion): OpenQuestion {
  const [prompt = '', ...others] = question.lines;
  const hasOtherParts = question.options.length + question.pairs.length > 0;
  if (hasOtherParts || !QUESTION_END.test(prompt) || others.length < MIN_PLAIN_OPTIONS) {
    return question;
  }
  return { ...question, lines: [prompt], options: others.map(optionTextRead) };
}

function listSplit(text: string): string[] {
  return text
    .split(/[،,؛;\n]|\s+ثم\s+/)
    .map((part) => part.trim())
    .filter((part) => part !== '');
}

function questionEntry(
  openQuestion: OpenQuestion,
  isVerdictSection: boolean,
  defaults: QuestionDefaults,
): ParsedEntry {
  const question = plainOptionsRead(openQuestion);
  const prompt = question.lines.join('\n');
  const answer = question.answers.join('\n').trim();
  const marksOf = (type: QuestionType) => question.marks ?? defaults.marks[type];

  if (question.options.length > 0) {
    const options = question.options.map(({ text }) => text);
    const named = answer === '' ? -1 : optionFind(answer, options);
    const index = named >= 0 ? named : question.options.findIndex(({ isCorrect }) => isCorrect);
    return {
      content: {
        type: 'multipleChoice',
        prompt,
        options,
        correctOptionIndex: index >= 0 ? index : null,
        marks: marksOf('multipleChoice'),
      },
      unusedAnswer: named >= 0 ? '' : answer,
    };
  }
  if (question.pairs.length > 0) {
    return {
      content: {
        type: 'matching',
        prompt,
        pairs: question.pairs,
        marks: marksOf('matching'),
      },
      unusedAnswer: answer,
    };
  }
  if (isOrderingPrompt(prompt)) {
    const ordering = orderingRead(question, prompt, answer);
    if (ordering) {
      const { unusedAnswer, ...parts } = ordering;
      return { content: { type: 'ordering', ...parts, marks: marksOf('ordering') }, unusedAnswer };
    }
  }
  const isTrue = verdictRead(answer);
  if (isTrue !== null || question.isTrueFalse || isVerdictSection) {
    return {
      content: {
        type: 'trueFalse',
        statement: dottedBracketsRemove(prompt),
        isTrue,
        marks: marksOf('trueFalse'),
      },
      unusedAnswer: isTrue === null ? answer : '',
    };
  }
  const blanks = blankCount(prompt);
  if (blanks > 0) {
    const answers = blanks === 1 ? [answer] : listSplit(answer);
    return {
      content: {
        type: 'fillBlank',
        text: prompt,
        answers: answers.filter((text) => text !== ''),
        marks: marksOf('fillBlank'),
      },
      unusedAnswer: '',
    };
  }
  return {
    content: {
      type: 'essay',
      prompt,
      modelAnswer: answer,
      lineCount: defaults.essayLineCount,
      marks: marksOf('essay'),
    },
    unusedAnswer: '',
  };
}

/** Items come from their own lines, or from a list after the colon. Null when there is no list. */
function orderingRead(
  question: OpenQuestion,
  prompt: string,
  answer: string,
): { prompt: string; items: string[]; unusedAnswer: string } | null {
  const colonIndex = prompt.indexOf(':');
  const inlineItems = colonIndex < 0 ? [] : listSplit(prompt.slice(colonIndex + 1));
  const isInline = question.items.length === 0 && inlineItems.length > 1;
  const items = isInline ? inlineItems : question.items;
  if (items.length === 0) return null;

  // A list in the answer is the correct order, when it holds the same items.
  const answerItems = listSplit(answer);
  const sortedKey = (texts: string[]) => texts.map(comparableText).sort().join('\n');
  const isSameList = sortedKey(answerItems) === sortedKey(items);
  return {
    prompt: isInline ? prompt.slice(0, colonIndex + 1) : prompt,
    items: isSameList ? answerItems : items,
    unusedAnswer: isSameList ? '' : answer,
  };
}
