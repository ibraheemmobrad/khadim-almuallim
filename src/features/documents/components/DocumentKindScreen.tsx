import { KindGrid } from '@/shared/catalog';
import { t } from '@/shared/lib/i18n';
import { Screen } from '@/shared/ui';

export function DocumentKindScreen() {
  return (
    <Screen title={t('documents.chooseKind')} backTo="/documents">
      <KindGrid />
    </Screen>
  );
}
