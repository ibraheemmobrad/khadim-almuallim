import { optionLetter, type QuestionContent } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { PaperFormat } from './paper-format';
import { shuffledIndexes } from './shuffle';
import { isLatinText } from './text-direction';

type ContentOf<Type extends QuestionContent['type']> = Extract<QuestionContent, { type: Type }>;

export interface LetteredText {
  letter: string;
  text: string;
  isCorrect: boolean;
}

export interface MatchingRow {
  left: string;
  /** Letter of the match in the second column. */
  answerLetter: string;
}

/** The text above the answers. Matching and ordering questions have a default one. */
export function questionPrompt(content: QuestionContent): string {
  switch (content.type) {
    case 'multipleChoice':
    case 'essay':
      return content.prompt;
    case 'trueFalse':
      return content.statement;
    case 'fillBlank':
      return content.text;
    case 'matching':
      return content.prompt.trim() === '' ? t('questions.instructMatching') : content.prompt;
    case 'ordering':
      return content.prompt.trim() === '' ? t('questions.instructOrdering') : content.prompt;
  }
}

/** Options that were written, lettered again so that no letter is missing. */
export function printedOptions(content: ContentOf<'multipleChoice'>): LetteredText[] {
  const { prompt, options, correctOptionIndex } = content;
  const isLatin = isLatinText(prompt);
  return options
    .map((text, index) => ({ text, isCorrect: index === correctOptionIndex }))
    .filter(({ text }) => text.trim() !== '')
    .map((option, index) => ({ ...option, letter: optionLetter(index, isLatin) }));
}

/** How many options fit beside each other on A4, by the longest one. */
export function optionColumnCount(options: LetteredText[]): 1 | 2 | 4 {
  const longest = Math.max(...options.map(({ text }) => text.length));
  if (longest <= 12) return 4;
  return longest <= 36 ? 2 : 1;
}

/** Both columns of a matching question, with the second one mixed. */
export function matchingColumns(
  id: string,
  content: ContentOf<'matching'>,
): { rows: MatchingRow[]; matches: LetteredText[] } {
  const pairs = content.pairs.filter(
    ({ left, right }) => left.trim() !== '' && right.trim() !== '',
  );
  const isLatin = isLatinText(questionPrompt(content));
  const order = shuffledIndexes(id, pairs.length);
  return {
    rows: pairs.map(({ left }, index) => ({
      left,
      answerLetter: optionLetter(order.indexOf(index), isLatin),
    })),
    matches: order.map((pairIndex, place) => ({
      letter: optionLetter(place, isLatin),
      text: pairs[pairIndex]?.right ?? '',
      isCorrect: false,
    })),
  };
}

/** The correct answer in words, or an empty text when the teacher has not given one. */
export function answerText(id: string, content: QuestionContent, format: PaperFormat): string {
  switch (content.type) {
    case 'multipleChoice': {
      const correct = printedOptions(content).find(({ isCorrect }) => isCorrect);
      return correct ? `${correct.letter}) ${correct.text}` : '';
    }
    case 'trueFalse':
      if (content.isTrue === null) return '';
      return t(content.isTrue ? 'questions.isTrue' : 'questions.isFalse');
    case 'fillBlank':
      return content.answers.filter((answer) => answer.trim() !== '').join('، ');
    case 'matching':
      return matchingColumns(id, content)
        .rows.map(({ left, answerLetter }) => `${left}: ${answerLetter}`)
        .join('، ');
    case 'ordering':
      return content.items.map((item, index) => `${format.number(index + 1)}. ${item}`).join('  ');
    case 'essay':
      return content.modelAnswer.trim();
  }
}
