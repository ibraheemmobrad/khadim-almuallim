import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';

export function documentSubjectText({ subjectKey, customSubject }: DocumentRecord): string {
  return subjectKey === 'other' && customSubject !== ''
    ? customSubject
    : t(`subjects.${subjectKey}`);
}

/** Describes a document in one line, such as "امتحان، العلوم، الصف السادس". */
export function documentSummaryText(document: DocumentRecord): string {
  const { kind, gradeLabel } = document;
  return [t(`kinds.${kind}`), documentSubjectText(document), gradeLabel]
    .filter((part) => part !== '')
    .join('، ');
}
