import {
  blankCount,
  isBlankText,
  isEditableContent,
  isQuestion,
  type EditableContent,
  type QuestionContent,
} from '@/features/documents';
import { mathParse } from '@/features/math';
import type { BlockRecord, DocumentKind } from '@/shared/lib/schema';
import { paperBlocks } from './paper-blocks';

type PaperProblem =
  | {
      problem:
        | 'emptyBlock'
        | 'headingAlone'
        | 'noPrompt'
        | 'noAnswer'
        | 'noBlank'
        | 'fewItems'
        | 'noMarks'
        | 'incompleteEquation';
    }
  | {
      problem:
        'emptyCells' | 'incompleteVerses' | 'emptyOptions' | 'missingAnswers' | 'incompletePairs';
      count: number;
    };

export type PaperIssue = PaperProblem & {
  blockId: string;
  blockType: EditableContent['type'];
  /** Counted from 1, as the editor announces it. */
  blockNumber: number;
};

const MIN_ITEMS = 2;

function emptyCount(texts: string[]): number {
  return texts.filter((text) => text.trim() === '').length;
}

/** Ids of headings followed by nothing, a page break, or a heading of the same or higher level. */
function lonelyHeadingIds(blocks: BlockRecord[]): Set<string> {
  const printed = paperBlocks(blocks);
  const lonely = printed.filter(({ content }, index) => {
    if (content.type !== 'heading') return false;
    const next = printed[index + 1]?.content;
    if (!next || next.type === 'pageBreak') return true;
    return next.type === 'heading' && next.level <= content.level;
  });
  return new Set(lonely.map(({ id }) => id));
}

function answerProblems(content: QuestionContent): PaperProblem[] {
  const problems: PaperProblem[] = [];
  switch (content.type) {
    case 'multipleChoice': {
      const { prompt, options, correctOptionIndex } = content;
      const count = emptyCount(options);
      if (prompt.trim() === '') problems.push({ problem: 'noPrompt' });
      if (options.length - count < MIN_ITEMS) problems.push({ problem: 'fewItems' });
      else if (count > 0) problems.push({ problem: 'emptyOptions', count });
      const answer = correctOptionIndex === null ? '' : (options[correctOptionIndex] ?? '');
      if (answer.trim() === '') problems.push({ problem: 'noAnswer' });
      return problems;
    }
    case 'trueFalse':
      return content.isTrue === null ? [{ problem: 'noAnswer' }] : [];
    case 'fillBlank': {
      const blanks = blankCount(content.text);
      if (blanks === 0) return [{ problem: 'noBlank' }];
      const answers = Array.from({ length: blanks }, (_, index) => content.answers[index] ?? '');
      const count = emptyCount(answers);
      return count > 0 ? [{ problem: 'missingAnswers', count }] : [];
    }
    case 'matching': {
      const halves = content.pairs.map(({ left, right }) => emptyCount([left, right]));
      const complete = halves.filter((empty) => empty === 0).length;
      const count = halves.filter((empty) => empty === 1).length;
      if (count > 0) problems.push({ problem: 'incompletePairs', count });
      if (complete < MIN_ITEMS) problems.push({ problem: 'fewItems' });
      return problems;
    }
    case 'ordering':
      return content.items.length < MIN_ITEMS ? [{ problem: 'fewItems' }] : [];
    // A model answer is optional, because the teacher often marks essays freely.
    case 'essay':
      return [];
  }
}

function blockProblems(content: EditableContent, documentKind: DocumentKind): PaperProblem[] {
  if (isBlankText(content)) return [{ problem: 'emptyBlock' }];
  if (content.type === 'table') {
    const count = emptyCount(content.rows.flat());
    return count > 0 ? [{ problem: 'emptyCells', count }] : [];
  }
  if (content.type === 'poetry') {
    const count = content.verses.filter(({ secondHalf }) => secondHalf.trim() === '').length;
    return count > 0 ? [{ problem: 'incompleteVerses', count }] : [];
  }
  if (content.type === 'equation') {
    const isComplete = mathParse(content.expression).every((line) => line.isComplete);
    return isComplete ? [] : [{ problem: 'incompleteEquation' }];
  }
  if (!isQuestion(content)) return [];
  const problems = answerProblems(content);
  // Only exams need marks.
  if (documentKind === 'exam' && content.marks === 0) problems.push({ problem: 'noMarks' });
  return problems;
}

/** Finds by reading what a sighted person would notice by looking at the paper. */
export function paperCheck(blocks: BlockRecord[], documentKind: DocumentKind): PaperIssue[] {
  const headingIds = lonelyHeadingIds(blocks);
  return blocks.flatMap(({ id, content }, index): PaperIssue[] => {
    if (!isEditableContent(content)) return [];
    const problems: PaperProblem[] = headingIds.has(id)
      ? [{ problem: 'headingAlone' }]
      : blockProblems(content, documentKind);
    return problems.map((problem) => ({
      ...problem,
      blockId: id,
      blockType: content.type,
      blockNumber: index + 1,
    }));
  });
}
