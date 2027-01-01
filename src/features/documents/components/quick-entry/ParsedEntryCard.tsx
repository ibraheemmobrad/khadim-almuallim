import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { hasAnswer, isQuestion, optionLetter, type QuestionContent } from '../../question';
import { questionLabel } from '../../question-label';
import type { ParsedEntry } from '../../question-parser';

interface ParsedEntryCardProps {
  entry: ParsedEntry;
  questionNumber: number;
}

/** What the app understood from one part of the text, in words. */
export function ParsedEntryCard({ entry, questionNumber }: ParsedEntryCardProps) {
  const { content, unusedAnswer } = entry;
  if (!isQuestion(content)) {
    return (
      <div className="px-2 pt-3">
        <p className="text-sm text-muted">{t('blocks.heading')}</p>
        <h2 className="text-lg font-bold wrap-break-word">{content.text}</h2>
      </div>
    );
  }
  return (
    <div className="card space-y-2 bg-surface wrap-break-word">
      <h2 className="text-sm text-muted">{questionLabel(content, questionNumber)}</h2>
      <QuestionSummary content={content} />
      {!hasAnswer(content) && (
        <p className="font-semibold text-danger">{t('quickEntry.answerMissing')}</p>
      )}
      {unusedAnswer !== '' && (
        <p className="font-semibold text-danger">
          {t('quickEntry.unusedAnswer', { answer: unusedAnswer })}
        </p>
      )}
    </div>
  );
}

function QuestionSummary({ content }: { content: QuestionContent }) {
  switch (content.type) {
    case 'multipleChoice':
      return (
        <>
          <Prompt text={content.prompt} />
          <ul className="space-y-1">
            {content.options.map((text, index) => {
              const option = t('questions.optionChoice', { letter: optionLetter(index), text });
              const isCorrect = index === content.correctOptionIndex;
              return (
                <li key={index} className={isCorrect ? 'font-bold' : undefined}>
                  {isCorrect ? t('quickEntry.correctOption', { option }) : option}
                </li>
              );
            })}
          </ul>
        </>
      );
    case 'trueFalse':
      return (
        <>
          <Prompt text={content.statement} />
          {content.isTrue !== null && (
            <Answer text={t(content.isTrue ? 'questions.isTrue' : 'questions.isFalse')} />
          )}
        </>
      );
    case 'fillBlank':
      return (
        <>
          <Prompt text={content.text} />
          <Answer text={content.answers.join('، ')} />
        </>
      );
    case 'matching':
      return (
        <>
          <Prompt text={content.prompt} />
          <ul className="space-y-1">
            {content.pairs.map((pair, index) => (
              <li key={index}>{t('quickEntry.pair', pair)}</li>
            ))}
          </ul>
        </>
      );
    case 'ordering':
      return (
        <>
          <Prompt text={content.prompt} />
          <ol className="space-y-1">
            {content.items.map((item, index) => (
              <li key={index}>{`${formatNumber(index + 1)}. ${item}`}</li>
            ))}
          </ol>
        </>
      );
    case 'essay':
      return (
        <>
          <Prompt text={content.prompt} />
          <Answer text={content.modelAnswer} />
        </>
      );
  }
}

function Prompt({ text }: { text: string }) {
  return <p className="text-lg font-semibold whitespace-pre-line">{text}</p>;
}

function Answer({ text }: { text: string }) {
  if (text === '') return null;
  return <p className="whitespace-pre-line">{t('questions.answer', { answer: text })}</p>;
}
