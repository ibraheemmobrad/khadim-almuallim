import type { LessonPartName } from '@/shared/lib/schema';

/** How a part that has several lines is printed. */
export const PART_LAYOUTS: Record<LessonPartName, 'numbered' | 'bulleted' | 'text'> = {
  objectives: 'numbered',
  aids: 'bulleted',
  warmUp: 'text',
  procedures: 'numbered',
  assessment: 'bulleted',
  homework: 'bulleted',
};

// Needs a space after the sign, so that a line such as "1.5 متر" keeps its number.
const TYPED_LABEL = /^(?:[-–•*]|[0-9٠-٩]{1,2}\s?[-–.)])\s+/;

/** The written lines without bullets and numbers, because the paper adds its own. */
export function lessonLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim().replace(TYPED_LABEL, ''))
    .filter((line) => line !== '');
}
