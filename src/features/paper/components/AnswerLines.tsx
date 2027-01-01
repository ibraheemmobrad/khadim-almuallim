import { t } from '@/shared/lib/i18n';
import type { PaperFormat } from '../paper-format';

interface AnswerLinesProps {
  lineCount: number;
  format: PaperFormat;
}

/** Ruled lines for handwriting. */
export function AnswerLines({ lineCount, format }: AnswerLinesProps) {
  return (
    <div role="img" aria-label={t('paper.answerSpace', { count: format.number(lineCount) })}>
      {Array.from({ length: lineCount }, (_, line) => (
        <div key={line} className="paper-answer-line" />
      ))}
    </div>
  );
}
