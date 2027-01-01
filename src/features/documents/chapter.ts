import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { BlockRecord, SectionRecord } from '@/shared/lib/schema';
import { anyWord } from '@/shared/lib/arabic-pattern';

/** A section of a book, with its place among the numbered chapters. */
export interface Chapter {
  id: string;
  title: string;
  /** Null for a preface and the like, and for titles in which the teacher wrote the number. */
  number: number | null;
  blocks: BlockRecord[];
}

const TITLE_WITHOUT_NUMBER = new RegExp(
  `^${anyWord(
    'مقدمة',
    'المقدمة',
    'تمهيد',
    'التمهيد',
    'تقديم',
    'إهداء',
    'شكر',
    'خاتمة',
    'الخاتمة',
    'مراجع',
    'المراجع',
    'المصادر',
    'ملحق',
    'ملاحق',
    'الملاحق',
    'المصطلحات',
    'الفصل',
    'الباب',
    'الوحدة',
    'الدرس',
    'الجزء',
    'القسم',
  )}(?=[\\s:،.\\-–]|$)`,
  'u',
);

export function chaptersOf(sections: SectionRecord[], blocks: BlockRecord[]): Chapter[] {
  let numberedCount = 0;
  return sections.map(({ id, title: storedTitle }) => {
    const title = storedTitle.trim();
    const hasNumber = !TITLE_WITHOUT_NUMBER.test(title);
    if (hasNumber) numberedCount += 1;
    return {
      id,
      title,
      number: hasNumber ? numberedCount : null,
      blocks: blocks.filter(({ sectionId }) => sectionId === id),
    };
  });
}

/** For example "الفصل ٢: الكسور", or only "المقدمة". */
export function chapterLabel({ number, title }: Pick<Chapter, 'number' | 'title'>): string {
  if (number === null) return title;
  const numberText = t('book.chapterNumber', { number: formatNumber(number) });
  return title === '' ? numberText : `${numberText}: ${title}`;
}
