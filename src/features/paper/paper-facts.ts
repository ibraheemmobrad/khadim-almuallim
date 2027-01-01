import { documentSubjectText } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import type { PaperFormat } from './paper-format';

export interface PaperFact {
  label: string;
  value: string;
}

function kindFacts(document: DocumentRecord, format: PaperFormat): PaperFact[] {
  switch (document.kind) {
    case 'lessonPlan': {
      const { unitTitle, lessonDate, periodCount } = document.details;
      return [
        { label: t('paper.unit'), value: unitTitle },
        { label: t('paper.date'), value: lessonDate === null ? '' : format.date(lessonDate) },
        { label: t('paper.periods'), value: format.number(periodCount) },
      ];
    }
    case 'exam': {
      const { examDate, durationMinutes } = document.details;
      return [
        { label: t('paper.date'), value: examDate === null ? '' : format.date(examDate) },
        {
          label: t('paper.duration'),
          value: durationMinutes === null ? '' : format.minutes(durationMinutes),
        },
      ];
    }
    case 'book':
      return [
        { label: t('paper.author'), value: document.details.authorName },
        { label: t('paper.edition'), value: document.details.edition },
      ];
    case 'worksheet':
    case 'summary':
    case 'freeform':
      return [];
  }
}

/** The line of facts under the title. Anything the teacher left out is skipped. */
export function paperFacts(
  document: DocumentRecord,
  totalMarks: number,
  format: PaperFormat,
): PaperFact[] {
  const hasSubject = document.subjectKey !== 'other' || document.customSubject !== '';
  return [
    { label: t('paper.subject'), value: hasSubject ? documentSubjectText(document) : '' },
    { label: t('paper.grade'), value: document.gradeLabel },
    ...kindFacts(document, format),
    { label: t('paper.totalMarks'), value: totalMarks === 0 ? '' : format.number(totalMarks) },
  ].filter(({ value }) => value !== '');
}
