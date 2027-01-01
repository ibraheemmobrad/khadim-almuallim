import { useLiveQuery } from 'dexie-react-hooks';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { t, type MessageKey } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { Button, Screen, TextAreaField } from '@/shared/ui';
import { draftRead, draftSave } from '../../repository';
import { useAutosave } from '../../useAutosave';
import { AutosaveStatus } from '../blocks/AutosaveStatus';
import { useBlockInsert } from '../blocks/useBlockInsert';
import { WithDocument } from '../WithDocument';

const HELP_KEYS = [
  'quickEntry.helpDictation',
  'quickEntry.helpChoice',
  'quickEntry.helpTrueFalse',
  'quickEntry.helpBlank',
  'quickEntry.helpMatching',
  'quickEntry.helpOrdering',
  'quickEntry.helpEssay',
] as const satisfies MessageKey[];

export function QuickEntryScreen() {
  return <WithDocument>{(document) => <DraftLoader document={document} />}</WithDocument>;
}

function DraftLoader({ document }: { document: DocumentRecord }) {
  const draft = useLiveQuery(async () => (await draftRead(document.id)) ?? null, [document.id]);
  return (
    <Screen title={t('quickEntry.title')} backTo={`/documents/${document.id}`}>
      {draft !== undefined && <DraftEditor document={document} initialText={draft?.text ?? ''} />}
    </Screen>
  );
}

interface DraftEditorProps {
  document: DocumentRecord;
  /** Read once: later saves come from this screen itself. */
  initialText: string;
}

function DraftEditor({ document, initialText }: DraftEditorProps) {
  const documentPath = `/documents/${document.id}`;
  const navigate = useNavigate();
  const { search } = useBlockInsert(document.id);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(initialText);
  const [hasTextError, setHasTextError] = useState(false);
  const { autosaver, autosaveState } = useAutosave((value: string) =>
    draftSave(document.id, value),
  );

  async function handleReview(): Promise<void> {
    if (text.trim() === '') {
      setHasTextError(true);
      textRef.current?.focus();
      return;
    }
    // The review reads the saved text. A failed save is announced here, and nothing is lost.
    const isSaved = await autosaver.flush();
    if (isSaved) await navigate(`${documentPath}/add/questions/review${search}`, { replace: true });
  }

  return (
    <>
      <div className="card space-y-4 bg-surface">
        <TextAreaField
          ref={textRef}
          label={t('quickEntry.text')}
          hint={t('quickEntry.hint')}
          error={hasTextError ? t('quickEntry.textRequired') : undefined}
          rows={10}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setHasTextError(false);
            autosaver.schedule(event.target.value);
          }}
        />
        <AutosaveStatus state={autosaveState} />
      </div>
      <Button onClick={() => void handleReview()}>{t('quickEntry.review')}</Button>
      <details className="card bg-surface">
        <summary className="min-h-11 cursor-pointer content-center text-lg font-semibold">
          {t('quickEntry.help')}
        </summary>
        <ul className="mt-3 space-y-3">
          {HELP_KEYS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
        <h2 className="mt-5 mb-2 font-semibold">{t('quickEntry.exampleTitle')}</h2>
        <p className="rounded-2xl bg-background p-4 whitespace-pre-line">
          {t('quickEntry.example')}
        </p>
      </details>
    </>
  );
}
