import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { BlockRecord } from '@/shared/lib/schema';
import { buttonClassName } from '@/shared/ui';
import {
  BLOCK_ICONS,
  blockSummaryText,
  isEditableContent,
  questionNumbers,
  type EditableContent,
} from '../../block-catalog';
import { isQuestion, marksTotal } from '../../question';
import { questionLabel } from '../../question-label';
import { blockList, documentBlockList } from '../../repository';
import { useReturnFocus } from '../../useReturnFocus';
import { StoredImage } from './StoredImage';
import { addPath } from './useBlockInsert';

const TEXT_KEYS = {
  main: { heading: 'blocks.content', empty: 'blocks.empty' },
  lesson: { heading: 'lesson.extraContent', empty: 'lesson.extraEmpty' },
  chapter: { heading: 'book.chapterContent', empty: 'book.chapterEmpty' },
} as const;

interface BlockOutlineProps {
  documentId: string;
  /** Limits the list to one chapter of a book. */
  sectionId?: string;
  /** What the blocks are to their document: all of it, an addition to a lesson, or a chapter. */
  purpose: keyof typeof TEXT_KEYS;
}

/** Blocks in order. Each one opens in its own screen. */
export function BlockOutline({ documentId, sectionId, purpose }: BlockOutlineProps) {
  const blocks = useLiveQuery(
    () => (sectionId === undefined ? documentBlockList(documentId) : blockList(sectionId)),
    [documentId, sectionId],
  );
  if (!blocks) return null;
  const numbers = questionNumbers(blocks);

  return (
    <section aria-labelledby="content-heading">
      <h2 id="content-heading" className="mb-4 text-xl font-semibold">
        {t(TEXT_KEYS[purpose].heading)}
      </h2>
      <QuestionOverview blocks={blocks} />
      {blocks.length === 0 ? (
        <p className="rounded-4xl border-2 border-dashed border-muted px-6 py-10 text-center text-muted">
          {t(TEXT_KEYS[purpose].empty)}
        </p>
      ) : (
        <ol className="grid gap-2">
          {blocks.map((block) => (
            <li key={block.id}>
              <BlockRow block={block} questionNumber={numbers.get(block.id)} />
            </li>
          ))}
        </ol>
      )}
      <Link
        to={addPath(documentId, sectionId === undefined ? {} : { in: sectionId })}
        className={buttonClassName(purpose === 'lesson' ? 'tonal' : 'primary', 'mt-5 w-full')}
      >
        {t('blocks.add')}
      </Link>
    </section>
  );
}

function QuestionOverview({ blocks }: { blocks: BlockRecord[] }) {
  const { size } = questionNumbers(blocks);
  if (size === 0) return null;
  const marks = marksTotal(blocks);
  return (
    <p className="mb-4 rounded-3xl bg-tonal px-5 py-3 font-semibold text-on-tonal">
      {t(marks === 0 ? 'questions.overview' : 'questions.overviewMarks', {
        count: formatNumber(size),
        marks: formatNumber(marks),
      })}
    </p>
  );
}

function blockLabel(content: EditableContent, questionNumber: number | undefined): string {
  return questionNumber !== undefined && isQuestion(content)
    ? questionLabel(content, questionNumber)
    : t(`blocks.${content.type}`);
}

interface BlockRowProps {
  block: BlockRecord;
  questionNumber: number | undefined;
}

function BlockRow({ block: { id, documentId, content }, questionNumber }: BlockRowProps) {
  const linkRef = useReturnFocus(id);
  if (!isEditableContent(content)) return null;
  const BlockIcon = BLOCK_ICONS[content.type];
  const summary = blockSummaryText(content);

  return (
    <Link
      ref={linkRef}
      to={`/documents/${documentId}/blocks/${id}`}
      className="pressable flex min-h-16 items-start gap-4 rounded-3xl bg-surface p-4"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tonal text-on-tonal">
        <BlockIcon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted">{blockLabel(content, questionNumber)}</span>{' '}
        {content.type === 'image' && (
          <StoredImage
            assetId={content.assetId}
            className="my-1 max-h-40 w-auto rounded-xl bg-white object-contain"
          />
        )}
        <span
          className={`line-clamp-3 wrap-break-word ${content.type === 'heading' ? 'text-xl font-bold' : ''}`}
        >
          {summary}
          {summary === '' && !['image', 'pageBreak'].includes(content.type) && (
            <span className="text-muted">{t('blocks.emptyText')}</span>
          )}
        </span>
      </span>
    </Link>
  );
}
