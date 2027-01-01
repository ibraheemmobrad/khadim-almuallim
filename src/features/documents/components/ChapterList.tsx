import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { Button, ChapterIcon, CoverIcon, ListRow, StatusMessage, type Status } from '@/shared/ui';
import { chapterLabel, chaptersOf, type Chapter } from '../chapter';
import { documentBlockList, sectionCreate, sectionList } from '../repository';
import { useReturnFocus } from '../useReturnFocus';

interface ChapterListProps {
  document: Extract<DocumentRecord, { kind: 'book' }>;
}

/** The cover and the chapters of a book. Each chapter has its own screen. */
export function ChapterList({ document }: ChapterListProps) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status | null>(null);
  const chapters = useLiveQuery(
    async () => chaptersOf(await sectionList(document.id), await documentBlockList(document.id)),
    [document.id],
  );
  if (!chapters) return null;
  const { subtitle, authorName, edition } = document.details;
  const coverText = [subtitle, authorName, edition].filter((text) => text !== '').join('، ');

  async function handleAdd(): Promise<void> {
    setStatus(null);
    try {
      const { id } = await sectionCreate(document.id, '');
      await navigate(`/documents/${document.id}/chapters/${id}`);
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <>
      <ul>
        <ListRow
          className="bg-surface"
          to={`/documents/${document.id}/details`}
          icon={<CoverIcon />}
          title={t('book.cover')}
          description={coverText === '' ? t('book.coverEmpty') : coverText}
        />
      </ul>
      <section aria-labelledby="chapters-heading">
        <h2 id="chapters-heading" className="mb-4 text-xl font-semibold">
          {t('book.chapters')}
        </h2>
        <ol className="grid gap-2">
          {chapters.map((chapter) => (
            <ChapterRow key={chapter.id} documentId={document.id} chapter={chapter} />
          ))}
        </ol>
        <Button className="mt-5 w-full" onClick={() => void handleAdd()}>
          {t('book.chapterAdd')}
        </Button>
        <StatusMessage status={status} />
      </section>
    </>
  );
}

function ChapterRow({ documentId, chapter }: { documentId: string; chapter: Chapter }) {
  const linkRef = useReturnFocus(chapter.id);
  const { length } = chapter.blocks;
  return (
    <ListRow
      ref={linkRef}
      className="bg-surface"
      to={`/documents/${documentId}/chapters/${chapter.id}`}
      icon={<ChapterIcon />}
      title={chapterLabel(chapter)}
      description={
        length === 0 ? t('blocks.emptyText') : t('book.blockCount', { count: formatNumber(length) })
      }
    />
  );
}
