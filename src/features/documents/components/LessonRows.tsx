import { formatDate, formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { LESSON_PART_NAMES, type LessonPlanRecord } from '@/shared/lib/schema';
import { CalendarIcon, LessonPartsIcon, ListRow } from '@/shared/ui';
import { writtenLessonParts } from '../lesson';

/** Opens what only lesson plans have, and says how much of it is written. */
export function LessonRows({ document }: { document: LessonPlanRecord }) {
  const { unitTitle, lessonDate } = document.details;
  const writtenCount = writtenLessonParts(document).length;
  const scheduleTexts = [unitTitle, lessonDate === null ? '' : formatDate(lessonDate)];
  const schedule = scheduleTexts.filter((text) => text !== '').join('، ');

  return (
    <ul className="grid gap-2">
      <ListRow
        className="bg-surface"
        to={`/documents/${document.id}/lesson`}
        icon={<LessonPartsIcon />}
        title={t('lesson.title')}
        description={
          writtenCount === 0
            ? t('lesson.notStarted')
            : t('lesson.written', {
                count: formatNumber(writtenCount),
                total: formatNumber(LESSON_PART_NAMES.length),
              })
        }
      />
      <ListRow
        className="bg-surface"
        to={`/documents/${document.id}/details`}
        icon={<CalendarIcon />}
        title={t('lesson.schedule')}
        description={schedule === '' ? t('lesson.scheduleEmpty') : schedule}
      />
    </ul>
  );
}
