import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { t } from '@/shared/lib/i18n';
import type { BlockRecord } from '@/shared/lib/schema';
import { buttonClassName } from '@/shared/ui';
import { BLOCK_ICONS, blockSummaryText, isEditableContent } from '../../block-catalog';
import { lastOpenedBlockRead, lastOpenedBlockSet } from '../../last-opened-block';
import { documentBlockList } from '../../repository';
import { StoredImage } from './StoredImage';

/** The document's blocks in order. Each one opens in its own screen. */
export function BlockOutline({ documentId }: { documentId: string }) {
  const blocks = useLiveQuery(() => documentBlockList(documentId), [documentId]);
  if (!blocks) return null;

  return (
    <section aria-labelledby="content-heading">
      <h2 id="content-heading" className="mb-4 text-xl font-semibold">
        {t('blocks.content')}
      </h2>
      {blocks.length === 0 ? (
        <p className="rounded-4xl border-2 border-dashed border-muted px-6 py-10 text-center text-muted">
          {t('blocks.empty')}
        </p>
      ) : (
        <ol className="grid gap-2">
          {blocks.map((block) => (
            <li key={block.id}>
              <BlockRow block={block} />
            </li>
          ))}
        </ol>
      )}
      <Link
        to={`/documents/${documentId}/add`}
        className={buttonClassName('primary', 'mt-5 w-full')}
      >
        {t('blocks.add')}
      </Link>
    </section>
  );
}

function BlockRow({ block: { id, documentId, content } }: { block: BlockRecord }) {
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
        <span className="block text-sm text-muted">{t(`blocks.${content.type}`)}</span>{' '}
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
