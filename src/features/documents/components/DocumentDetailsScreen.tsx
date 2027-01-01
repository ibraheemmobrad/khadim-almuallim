import { t } from '@/shared/lib/i18n';
import { Screen, toastShow, useCloseScreen } from '@/shared/ui';
import { documentUpdate } from '../repository';
import { DocumentForm } from './DocumentForm';
import { WithDocument } from './WithDocument';

export function DocumentDetailsScreen() {
  const closeScreen = useCloseScreen('/documents');

  return (
    <WithDocument>
      {(document) => (
        <Screen title={t('documentForm.editTitle')} backTo={`/documents/${document.id}`}>
          <DocumentForm
            base={document}
            hasDetailFields
            submitLabel={t('documentForm.save')}
            onSave={async (input) => {
              await documentUpdate(document.id, input);
              toastShow(t('documentForm.saved'));
              closeScreen();
            }}
          />
        </Screen>
      )}
    </WithDocument>
  );
}
