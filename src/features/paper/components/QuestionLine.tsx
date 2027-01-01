import { blankSplit, type QuestionContent } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { PaperFormat } from '../paper-format';
import { questionPrompt } from '../question-parts';
import { isLatinText } from '../text-direction';

export interface PaperQuestionProps {
  id: string;
  number: number;
  content: QuestionContent;
  format: PaperFormat;
}

/** The number, the text and the marks of a question. */
export function QuestionLine({ number, content, format }: Omit<PaperQuestionProps, 'id'>) {
  const prompt = questionPrompt(content);
  const isLatin = isLatinText(prompt);
  const marks = isLatin
    ? `(${String(content.marks)})`
    : t('questions.paperMarks', { marks: format.number(content.marks) });
  return (
    <p className="paper-prompt" dir={isLatin ? 'ltr' : 'rtl'}>
      <span className="paper-question-number">{isLatin ? number : format.number(number)}.</span>{' '}
      {content.type === 'fillBlank' ? <TextWithBlanks text={prompt} /> : prompt}
      {content.marks > 0 && <span className="paper-marks"> {marks}</span>}
    </p>
  );
}

function TextWithBlanks({ text }: { text: string }) {
  return blankSplit(text).map((part, index) => (
    <span key={index}>
      {index > 0 && (
        <span role="img" aria-label={t('questions.blankSpoken')} className="paper-blank" />
      )}
      {part}
    </span>
  ));
}
