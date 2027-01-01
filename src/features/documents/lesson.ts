import {
  LESSON_PART_NAMES,
  type DocumentRecord,
  type LessonPartName,
  type LessonParts,
} from '@/shared/lib/schema';

export function lessonPartsOf(details: LessonParts): LessonParts {
  const { objectives, aids, warmUp, procedures, assessment, homework } = details;
  return { objectives, aids, warmUp, procedures, assessment, homework };
}

/** Names of the written parts in their printed order. Other kinds of documents have none. */
export function writtenLessonParts(document: DocumentRecord): LessonPartName[] {
  if (document.kind !== 'lessonPlan') return [];
  const { details } = document;
  return LESSON_PART_NAMES.filter((name) => details[name].trim() !== '');
}

export function missingLessonParts(document: DocumentRecord): LessonPartName[] {
  if (document.kind !== 'lessonPlan') return [];
  const written = writtenLessonParts(document);
  return LESSON_PART_NAMES.filter((name) => !written.includes(name));
}
