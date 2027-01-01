import { useState } from 'react';
import { Navigate } from 'react-router';
import { t } from '@/shared/lib/i18n';
import { LESSON_PART_NAMES, type LessonPlanRecord } from '@/shared/lib/schema';
import { Button, Screen, TextAreaField, useCloseScreen } from '@/shared/ui';
import { lessonPartsOf } from '../lesson';
import { lessonPartsUpdate } from '../repository';
import { useAutosave } from '../useAutosave';
import { AutosaveStatus } from './blocks/AutosaveStatus';
import { WithDocument } from './WithDocument';

export function LessonScreen() {
  return (
    <WithDocument>
      {(document) =>
        document.kind === 'lessonPlan' ? (
          <LessonEditor key={document.id} document={document} />
        ) : (
          <Navigate to={`/documents/${document.id}`} replace />
        )
      }
    </WithDocument>
  );
}

/** All parts of the lesson on one screen, saved as they are written. */
function LessonEditor({ document }: { document: LessonPlanRecord }) {
  const documentPath = `/documents/${document.id}`;
  const closeScreen = useCloseScreen(documentPath);
  // Read once: later saves come from this screen itself.
  const [parts, setParts] = useState(() => lessonPartsOf(document.details));
  const { autosaver, autosaveState } = useAutosave((value: typeof parts) =>
    lessonPartsUpdate(document.id, value),
  );

  return (
    <Screen title={t('lesson.title')} backTo={documentPath}>
      <div className="card space-y-6 bg-surface">
        <p>{t('lesson.hint')}</p>
        {LESSON_PART_NAMES.map((name) => (
          <TextAreaField
            key={name}
            label={t(`lesson.${name}`)}
            hint={t(`lesson.${name}Hint`)}
            value={parts[name]}
            onChange={(event) => {
              const nextParts = { ...parts, [name]: event.target.value };
              setParts(nextParts);
              autosaver.schedule(nextParts);
            }}
          />
        ))}
        <AutosaveStatus state={autosaveState} />
      </div>
      <Button onClick={closeScreen}>{t('blocks.done')}</Button>
    </Screen>
  );
}
