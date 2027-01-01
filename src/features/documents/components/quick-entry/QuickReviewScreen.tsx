import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import {
  Button,
  buttonClassName,
  Screen,
  StatusMessage,
  toastShow,
  useCloseScreen,
  type Status,
} from '@/shared/ui';
import { lastOpenedBlockSet } from '../../last-opened-block';
import { questionDefaultsRead } from '../../new-content';
import { hasAnswer, isQuestion, marksTotal } from '../../question';
import { questionsParse } from '../../question-parser';
import { draftRead } from '../../repository';
import { useBlockInsert } from '../blocks/useBlockInsert';
import { WithDocument } from '../WithDocument';
import { ParsedEntryCard } from './ParsedEntryCard';

export function QuickReviewScreen() {
  return <WithDocument>{(document) => <QuickReview document={document} />}</WithDocument>;
}

function QuickReview({ document }: { document: DocumentRecord }) {
  const entries = useLiveQuery(async () => {
    const draft = await draftRead(document.id);
    return draft ? questionsParse(draft.text, await questionDefaultsRead(document)) : [];
  }, [document]);
  return (
    <Screen title={t('quickEntry.reviewTitle')} backTo={`/documents/${document.id}`}>
      {entries && <ReviewedEntries document={document} entries={entries} />}
    </Screen>
  );
}

interface ReviewedEntriesProps {
  document: DocumentRecord;
  entries: ReturnType<typeof questionsParse>;
}

function ReviewedEntries({ document, entries }: ReviewedEntriesProps) {
  const documentPath = `/documents/${document.id}`;
  const closeScreen = useCloseScreen(documentPath);
  const { insertDraft, search } = useBlockInsert(document.id);
  const [isAdding, setIsAdding] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const contents = entries.map(({ content }) => content);
  const questions = contents.filter(isQuestion);
  const unansweredCount = questions.filter((question) => !hasAnswer(question)).length;

  async function handleAdd(): Promise<void> {
    setIsAdding(true);
    setStatus(null);
    try {
      const [firstBlock] = await insertDraft(contents);
      if (firstBlock) lastOpenedBlockSet(firstBlock.id);
      toastShow(t('quickEntry.added', { count: formatNumber(questions.length) }));
      closeScreen();
    } catch (error) {
      setIsAdding(false);
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <>
      <div className="rounded-3xl bg-tonal px-5 py-4 text-on-tonal">
        {questions.length === 0 ? (
          <p className="font-semibold">{t('quickEntry.empty')}</p>
        ) : (
          <>
            <p className="font-semibold">
              {t('quickEntry.found', {
                count: formatNumber(questions.length),
                marks: formatNumber(marksTotal(contents.map((content) => ({ content })))),
              })}
            </p>
            <p>
              {unansweredCount === 0
                ? t('quickEntry.allAnswered')
                : t('quickEntry.unanswered', { count: formatNumber(unansweredCount) })}
            </p>
          </>
        )}
      </div>

      <div className="grid gap-3">
        {contents.length > 0 && (
          <Button disabled={isAdding} onClick={() => void handleAdd()}>
            {t('quickEntry.add')}
          </Button>
        )}
        <Link
          to={`${documentPath}/add/questions${search}`}
          replace
          className={buttonClassName('tonal')}
        >
          {t('quickEntry.edit')}
        </Link>
        <StatusMessage status={status} />
      </div>

      {contents.length > 0 && (
        <>
          <p className="text-muted">{t('quickEntry.reviewHint')}</p>
          <ol className="space-y-3">
            {entries.map((entry, index) => (
              // The list is read from the text as a whole, so places identify its entries.
              <li key={index}>
                <ParsedEntryCard
                  entry={entry}
                  questionNumber={contents.slice(0, index + 1).filter(isQuestion).length}
                />
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
