import { t } from '@/shared/lib/i18n';
import { answerText } from '../question-parts';
import { QuestionLine, type PaperQuestionProps } from './QuestionLine';

/** A question on the answer key, followed by its answer in words. */
export function PaperAnswer({ id, number, content, format }: PaperQuestionProps) {
  const answer = answerText(id, content, format);
  return (
    <div className="paper-question">
      <QuestionLine number={number} content={content} format={format} />
      <p className="paper-answer">
        {answer === '' ? t('questions.answerMissing') : t('questions.answer', { answer })}
      </p>
    </div>
  );
}
