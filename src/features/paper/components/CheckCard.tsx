import { Link } from 'react-router';
import { missingLessonParts } from '@/features/documents';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { paperCheck, type PaperIssue } from '../paper-check';
import type { PaperContent } from '../paper-content';

const ROW_CLASSES = 'pressable block min-h-14 rounded-3xl bg-background px-4 py-3';

function issueText(issue: PaperIssue): string {
  const count = 'count' in issue ? formatNumber(issue.count) : '';
  return t(`check.${issue.problem}`, { count });
}

interface CheckCardProps {
  document: DocumentRecord;
  content: PaperContent;
}

/** Says in words what may be wrong on the paper. Each point opens the place to fix it. */
export function CheckCard({ document, content: { blocks, profile } }: CheckCardProps) {
  const issues = paperCheck(blocks, document.kind);
  const isLetterheadMissing = document.pageSettings.hasHeader && profile.schoolName === '';
  const missingParts = missingLessonParts(document);
  const isClear = issues.length === 0 && missingParts.length === 0 && !isLetterheadMissing;

  return (
    <section aria-labelledby="check-heading" className="card bg-surface print:hidden">
      <h2 id="check-heading" className="text-xl font-semibold">
        {t('check.title')}
      </h2>
      <p className="text-muted">{t(isClear ? 'check.clear' : 'check.intro')}</p>
      {!isClear && (
        <ul className="mt-4 grid gap-2">
          {missingParts.length > 0 && (
            <li>
              <Link to={`/documents/${document.id}/lesson`} className={ROW_CLASSES}>
                <span className="block font-semibold">{t('check.lessonParts')}</span>{' '}
                <span className="text-sm">
                  {missingParts.map((name) => t(`lesson.${name}`)).join('، ')}
                </span>
              </Link>
            </li>
          )}
          {issues.map((issue) => (
            <li key={`${issue.blockId}-${issue.problem}`}>
              <Link
                to={`/documents/${document.id}/blocks/${issue.blockId}`}
                className={ROW_CLASSES}
              >
                <span className="block font-semibold">
                  {t('check.item', {
                    position: formatNumber(issue.blockNumber),
                    type: t(`blocks.${issue.blockType}`),
                  })}
                </span>{' '}
                <span className="text-sm">{issueText(issue)}</span>
              </Link>
            </li>
          ))}
          {isLetterheadMissing && (
            <li>
              <Link to="/profile" className={ROW_CLASSES}>
                <span className="block font-semibold">{t('check.letterhead')}</span>{' '}
                <span className="text-sm">{t('check.letterheadHint')}</span>
              </Link>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
