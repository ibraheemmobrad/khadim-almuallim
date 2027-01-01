import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';

/** Describes a document in one line, such as "امتحان، العلوم، الصف السادس". */
export function documentSummaryText(document: DocumentRecord): string {
  const { kind, subjectKey, customSubject, gradeLabel } = document;
  const subject =
    subjectKey === 'other' && customSubject !== '' ? customSubject : t(`subjects.${subjectKey}`);
  return [t(`kinds.${kind}`), subject, gradeLabel].filter((part) => part !== '').join('، ');
}
