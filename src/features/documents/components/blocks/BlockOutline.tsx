import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef } from 'react';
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
import { lastOpenedBlockRead, lastOpenedBlockSet } from '../../last-opened-block';
import { isQuestion, marksTotal } from '../../question';
import { questionLabel } from '../../question-label';
import { documentBlockList } from '../../repository';
import { StoredImage } from './StoredImage';

interface BlockOutlineProps {
  documentId: string;
  /** True when the document has its main content elsewhere, as lesson plans do. */
  isExtra: boolean;
}

/** The document's blocks in order. Each one opens in its own screen. */
export function BlockOutline({ documentId, isExtra }: BlockOutlineProps) {
  const blocks = useLiveQuery(() => documentBlockList(documentId), [documentId]);
  if (!blocks) return null;
  const numbers = questionNumbers(blocks);

  return (
    <section aria-labelledby="content-heading">
      <h2 id="content-heading" className="mb-4 text-xl font-semibold">
        {t(isExtra ? 'lesson.extraContent' : 'blocks.content')}
      </h2>
      <QuestionOverview blocks={blocks} />
      {blocks.length === 0 ? (
        <p className="rounded-4xl border-2 border-dashed border-muted px-6 py-10 text-center text-muted">
          {t(isExtra ? 'lesson.extraEmpty' : 'blocks.empty')}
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
        to={`/documents/${documentId}/add`}
        className={buttonClassName(isExtra ? 'tonal' : 'primary', 'mt-5 w-full')}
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
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (lastOpenedBlockRead() !== id) return;
    lastOpenedBlockSet(null);
    linkRef.current?.focus();
  }, [id]);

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
