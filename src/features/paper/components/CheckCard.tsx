import { Link } from 'react-router';
import { chapterLabel, chaptersOf, missingLessonParts } from '@/features/documents';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { BlockRecord, DocumentRecord } from '@/shared/lib/schema';
import { paperCheck, type PaperIssue } from '../paper-check';
import type { PaperContent } from '../paper-content';

const ROW_CLASSES = 'pressable block min-h-14 rounded-3xl bg-background px-4 py-3';

function issueText(issue: PaperIssue): string {
  const count = 'count' in issue ? formatNumber(issue.count) : '';
  const symbols = 'symbols' in issue ? issue.symbols : '';
  return t(`check.${issue.problem}`, { count, symbols });
}

interface CheckGroup {
  id: string;
  /** Empty for documents without chapters. */
  label: string;
  blocks: BlockRecord[];
  isEmpty: boolean;
}

/** Blocks are counted from the start of their chapter, as the editor counts them. */
function checkGroups(document: DocumentRecord, { sections, blocks }: PaperContent): CheckGroup[] {
  if (document.kind !== 'book') return [{ id: document.id, label: '', blocks, isEmpty: false }];
  return chaptersOf(sections, blocks).map((chapter) => ({
    id: chapter.id,
    label: chapterLabel(chapter),
    blocks: chapter.blocks,
    isEmpty: chapter.blocks.length === 0,
  }));
}

interface CheckCardProps {
  document: DocumentRecord;
  content: PaperContent;
}

/** Says in words what may be wrong on the paper. Each point opens the place to fix it. */
export function CheckCard({ document, content }: CheckCardProps) {
  const { profile } = content;
  const groups = checkGroups(document, content);
  const emptyChapters = groups.filter(({ isEmpty }) => isEmpty);
  const issues = groups.flatMap(({ label, blocks }) =>
    paperCheck(blocks, document.kind).map((issue) => ({ ...issue, chapter: label })),
  );
  const isLetterheadMissing = document.pageSettings.hasHeader && profile.schoolName === '';
  const missingParts = missingLessonParts(document);
  const isQuranMissing = content.quran === null;
  const isClear =
    issues.length + missingParts.length + emptyChapters.length === 0 &&
    !isLetterheadMissing &&
    !isQuranMissing;

  return (
    <section aria-labelledby="check-heading" className="card bg-surface print:hidden">
      <h2 id="check-heading" className="text-xl font-semibold">
        {t('check.title')}
      </h2>
      <p className="text-muted">{t(isClear ? 'check.clear' : 'check.intro')}</p>
      {!isClear && (
        <ul className="mt-4 grid gap-2">
          {isQuranMissing && (
            <li className="rounded-3xl bg-background px-4 py-3">{t('quran.loadFailed')}</li>
          )}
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
          {emptyChapters.map(({ id, label }) => (
            <li key={id}>
              <Link to={`/documents/${document.id}/chapters/${id}`} className={ROW_CLASSES}>
                <span className="block font-semibold">{label}</span>{' '}
                <span className="text-sm">{t('check.emptyChapter')}</span>
              </Link>
            </li>
          ))}
          {issues.map((issue) => (
            <li key={`${issue.blockId}-${issue.problem}`}>
              <Link
                to={`/documents/${document.id}/blocks/${issue.blockId}`}
                className={ROW_CLASSES}
              >
                <span className="block font-semibold">
                  {t(issue.chapter === '' ? 'check.item' : 'check.itemInChapter', {
                    chapter: issue.chapter,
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
