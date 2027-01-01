import { t } from '@/shared/lib/i18n';
import { Screen } from '@/shared/ui';
import { ExportSection } from './ExportSection';
import { ImportSection } from './ImportSection';

export function BackupScreen() {
  return (
    <Screen title={t('backup.title')} backTo="/settings">
      <ExportSection />
      <ImportSection />
    </Screen>
  );
}
