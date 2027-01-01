import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { Link, useLoaderData, useParams } from 'react-router';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { SectionRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import {
  Button,
  buttonClassName,
  Dialog,
  Screen,
  StatusMessage,
  TextField,
  toastShow,
  useCloseScreen,
  type Status,
} from '@/shared/ui';
import { chapterLabel, chaptersOf } from '../chapter';
import { lastOpenedBlockRead, lastOpenedBlockSet } from '../last-opened-block';
import { sectionDelete, sectionList, sectionMove, sectionRead, sectionRename } from '../repository';
import type { chapterLoader } from '../screen-loaders';
import { useAutosave } from '../useAutosave';
import { AutosaveStatus } from './blocks/AutosaveStatus';
import { BlockOutline } from './blocks/BlockOutline';
import { PositionCard } from './blocks/PositionCard';

const TITLE_MAX_LENGTH = 200;

export function ChapterScreen() {
  const { documentId = '', sectionId = '' } = useParams();
  const loaded = useLoaderData<typeof chapterLoader>();
  const section = useLiveQuery(
    async () => (await sectionRead(sectionId)) ?? null,
    [sectionId],
    loaded.section,
  );
  const documentPath = `/documents/${documentId}`;

  if (section === null) {
    return (
      <Screen title={t('book.chapterNotFound')} backTo={documentPath}>
        <Link to={documentPath} replace className={buttonClassName('primary')}>
          {t('blocks.openDocument')}
        </Link>
      </Screen>
    );
  }
  return <ChapterEditor key={section.id} section={section} initialSections={loaded.sections} />;
}

interface ChapterEditorProps {
  section: SectionRecord;
  initialSections: SectionRecord[];
}

function ChapterEditor({ section, initialSections }: ChapterEditorProps) {
  const { id, documentId } = section;
  const closeScreen = useCloseScreen(`/documents/${documentId}`);
  const sections = useLiveQuery(() => sectionList(documentId), [documentId], initialSections);
  // Read once: later saves come from this screen itself.
  const [title, setTitle] = useState(section.title);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const { autosaver, autosaveState } = useAutosave((value: string) => sectionRename(id, value));

  useEffect(
    () => () => {
      // Leaving for a block keeps that block in mind, and leaving for the book keeps the chapter.
      if (lastOpenedBlockRead() === null) lastOpenedBlockSet(id);
    },
    [id],
  );

  const chapters = chaptersOf(sections, []);
  const index = chapters.findIndex((chapter) => chapter.id === id);
  const chapter = chapters[index];
  if (!chapter) return null;
  const label = chapterLabel(chapter);

  function closeDialog(): void {
    setIsConfirmingDelete(false);
  }

  async function handleDelete(): Promise<void> {
    closeDialog();
    autosaver.cancel();
    try {
      await sectionDelete(id);
      toastShow(t('book.chapterDeleted'));
      closeScreen();
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <Screen title={label} backTo={`/documents/${documentId}`}>
      <div className="card space-y-4 bg-surface">
        <TextField
          label={t('book.chapterTitle')}
          hint={t('book.chapterTitleHint')}
          value={title}
          maxLength={TITLE_MAX_LENGTH}
          autoComplete="off"
          onChange={(event) => {
            setTitle(event.target.value);
            autosaver.schedule(event.target.value);
          }}
        />
        <AutosaveStatus state={autosaveState} />
      </div>

      <BlockOutline documentId={documentId} sectionId={id} purpose="chapter" />
      <Button variant="tonal" onClick={closeScreen}>
        {t('blocks.done')}
      </Button>

      {chapters.length > 1 && (
        <>
          <PositionCard
            index={index}
            count={chapters.length}
            positionText={(chapterIndex) =>
              t('book.chapterPosition', {
                position: formatNumber(chapterIndex + 1),
                count: formatNumber(chapters.length),
              })
            }
            onMove={(direction) => sectionMove(id, direction)}
          />
          <Button
            variant="danger"
            onClick={() => {
              setIsConfirmingDelete(true);
            }}
          >
            {t('book.chapterDelete')}
          </Button>
        </>
      )}
      <StatusMessage status={status} />

      {isConfirmingDelete && (
        <Dialog title={t('book.chapterDeleteTitle')} onClose={closeDialog}>
          <p className="wrap-break-word">{t('book.chapterDeleteWarning', { chapter: label })}</p>
          <div className="mt-6 grid gap-3">
            <Button variant="tonal" onClick={closeDialog}>
              {t('documents.cancel')}
            </Button>
            <Button variant="danger" onClick={() => void handleDelete()}>
              {t('documents.deleteConfirm')}
            </Button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}
