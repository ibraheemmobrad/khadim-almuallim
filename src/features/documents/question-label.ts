import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { QuestionContent } from './question';

/** For example "سؤال ٣: ترتيب، الدرجة: ٢". */
export function questionLabel(content: QuestionContent, questionNumber: number): string {
  return t(content.marks === 0 ? 'questions.label' : 'questions.labelMarks', {
    number: formatNumber(questionNumber),
    type: t(`blocks.${content.type}`),
    marks: formatNumber(content.marks),
  });
}
