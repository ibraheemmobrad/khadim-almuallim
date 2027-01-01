import { useLiveQuery } from 'dexie-react-hooks';
import { Navigate, useNavigate, useParams } from 'react-router';
import { profileRead } from '@/features/profile';
import { isDocumentKind } from '@/shared/catalog';
import { t } from '@/shared/lib/i18n';
import type { DocumentInput, DocumentKind } from '@/shared/lib/schema';
import { Screen } from '@/shared/ui';
import { documentCreate, documentList } from '../repository';
import { DocumentForm } from './DocumentForm';

/** Starts from the profile and the latest document, because teachers repeat subject and grade. */
async function newDocumentBase(kind: DocumentKind): Promise<DocumentInput> {
  const [profile, [latest]] = await Promise.all([profileRead(), documentList()]);
  const shared = {
    title: '',
    designKey: profile.defaultDesignKey,
    subjectKey: latest?.subjectKey ?? ('arabic' as const),
    customSubject: latest?.customSubject ?? '',
    gradeLabel: latest?.gradeLabel ?? '',
  };
  if (kind === 'book') return { ...shared, kind, details: { authorName: profile.teacherName } };
  return { ...shared, kind };
}

export function DocumentCreateScreen() {
  const { kind } = useParams();
  return isDocumentKind(kind) ? <NewDocument kind={kind} /> : <Navigate to="/" replace />;
}

function NewDocument({ kind }: { kind: DocumentKind }) {
  const navigate = useNavigate();
  const base = useLiveQuery(() => newDocumentBase(kind), [kind]);

  return (
    <Screen title={t('documentForm.createTitle', { kind: t(`kinds.${kind}`) })} backTo="/documents">
      {base && (
        <DocumentForm
          base={base}
          hasDetailFields={false}
          submitLabel={t('documentForm.create')}
          onSave={async (input) => {
            const { id } = await documentCreate(input);
            await navigate(`/documents/${id}`, { replace: true });
            // A lesson plan always has the same parts, so writing starts at once.
            if (kind === 'lessonPlan') await navigate(`/documents/${id}/lesson`);
          }}
        />
      )}
    </Screen>
  );
}
