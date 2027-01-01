import { t } from '@/shared/lib/i18n';
import { Button, Screen } from '@/shared/ui';
import { SampleExam } from './SampleExam';

async function printWhenFontsAreReady(): Promise<void> {
  await document.fonts.ready;
  window.print();
}

export function PrintTrialScreen() {
  return (
    // Browsers suggest the document title as the PDF file name.
    <Screen
      title={t('printTrial.title')}
      documentTitle={t('printTrial.fileName')}
      backTo="/"
      className="print:block print:max-w-none print:p-0"
    >
      <div className="space-y-5 print:hidden">
        <p className="text-muted">{t('printTrial.help')}</p>
        <Button className="w-full" onClick={() => void printWhenFontsAreReady()}>
          {t('printTrial.print')}
        </Button>
      </div>

      <section aria-label={t('printTrial.preview')}>
        <SampleExam />
      </section>
    </Screen>
  );
}
