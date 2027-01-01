import type { ComponentType } from 'react';
import type { DocumentKind } from '@/shared/lib/schema';
import {
  BookIcon,
  ExamIcon,
  FreeformIcon,
  LessonPlanIcon,
  SummaryIcon,
  WorksheetIcon,
} from '@/shared/ui';

interface KindAppearance {
  KindIcon: ComponentType<{ className?: string }>;
  tintClass: string;
}

/** In the order shown to the teacher. Import schema types only: the home screen loads without Zod. */
export const DOCUMENT_KINDS = [
  'lessonPlan',
  'exam',
  'worksheet',
  'book',
  'summary',
  'freeform',
] as const satisfies DocumentKind[];

export const KIND_APPEARANCE: Record<DocumentKind, KindAppearance> = {
  lessonPlan: { KindIcon: LessonPlanIcon, tintClass: 'bg-(--tint-lesson-plan)' },
  exam: { KindIcon: ExamIcon, tintClass: 'bg-(--tint-exam)' },
  worksheet: { KindIcon: WorksheetIcon, tintClass: 'bg-(--tint-worksheet)' },
  book: { KindIcon: BookIcon, tintClass: 'bg-(--tint-book)' },
  summary: { KindIcon: SummaryIcon, tintClass: 'bg-(--tint-summary)' },
  freeform: { KindIcon: FreeformIcon, tintClass: 'bg-(--tint-freeform)' },
};

export function isDocumentKind(value: unknown): value is DocumentKind {
  return DOCUMENT_KINDS.some((kind) => kind === value);
}
