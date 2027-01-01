import type { QuestionContent } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import {
  matchingColumns,
  optionColumnCount,
  printedOptions,
  questionPrompt,
} from '../question-parts';
import { shuffledIndexes } from '../shuffle';
import { isLatinText } from '../text-direction';
import { AnswerLines } from './AnswerLines';
import { QuestionLine, type PaperQuestionProps } from './QuestionLine';

/** A question on the student's paper. */
export function PaperQuestion({ id, number, content, format }: PaperQuestionProps) {
  return (
    <div
      className="paper-question"
      data-type={content.type}
      dir={isLatinText(questionPrompt(content)) ? 'ltr' : 'rtl'}
    >
      <QuestionLine number={number} content={content} format={format} />
      <AnswerArea id={id} content={content} format={format} />
    </div>
  );
}

function AnswerArea({ id, content, format }: Omit<PaperQuestionProps, 'number'>) {
  switch (content.type) {
    case 'multipleChoice': {
      const options = printedOptions(content);
      if (options.length === 0) return null;
      return (
        <ol className="paper-options" data-columns={optionColumnCount(options)}>
          {options.map(({ letter, text }) => (
            <li key={letter}>
              <b>{letter})</b> <bdi>{text}</bdi>
            </li>
          ))}
        </ol>
      );
    }
    case 'trueFalse':
      return <AnswerBrackets />;
    case 'fillBlank':
      return null;
    case 'matching':
      return <MatchingTable id={id} content={content} format={format} />;
    case 'ordering':
      return (
        <ul className="paper-order">
          {shuffledIndexes(id, content.items.length).map((itemIndex) => (
            <li key={itemIndex}>
              <AnswerBrackets /> <bdi>{content.items[itemIndex]}</bdi>
            </li>
          ))}
        </ul>
      );
    case 'essay':
      return <AnswerLines lineCount={content.lineCount} format={format} />;
  }
}

/** Brackets to write a short answer in. */
function AnswerBrackets() {
  return (
    <span className="paper-brackets">{'(\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0)'}</span>
  );
}

interface MatchingTableProps extends Pick<PaperQuestionProps, 'id' | 'format'> {
  content: Extract<QuestionContent, { type: 'matching' }>;
}

function MatchingTable({ id, content, format }: MatchingTableProps) {
  const { rows, matches } = matchingColumns(id, content);
  return (
    <table className="paper-matching">
      <thead>
        <tr>
          <th scope="col">{t('questions.columnAnswer')}</th>
          <th scope="col">{t('questions.columnFirst')}</th>
          <th scope="col">{t('questions.columnSecond')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ left }, index) => (
          <tr key={index}>
            <td />
            <td>
              <b>{format.number(index + 1)}.</b> <bdi>{left}</bdi>
            </td>
            <td>
              <b>{matches[index]?.letter})</b> <bdi>{matches[index]?.text}</bdi>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
