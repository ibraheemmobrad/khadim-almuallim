import { Link } from 'react-router';
import { t } from '@/shared/lib/i18n';
import { Button } from '@/shared/ui';
import { SampleExam } from './SampleExam';

async function printWhenFontsAreReady(): Promise<void> {
  await document.fonts.ready;
  window.print();
}

export function PrintTrialScreen() {
  return (
    <main className="screen print:block print:max-w-none print:p-0">
      {/* Browsers suggest the page title as the PDF file name. */}
      <title>{t('printTrial.fileName')}</title>
      <header className="flex items-center gap-2 print:hidden">
        <Link
          to="/"
          aria-label={t('printTrial.back')}
          className="pressable grid size-12 place-items-center rounded-full bg-surface text-primary-strong"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6 rtl:-scale-x-100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
        </Link>
        <h1 tabIndex={-1} className="text-2xl font-bold">
          {t('printTrial.title')}
        </h1>
      </header>

      <div className="space-y-5 print:hidden">
        <p className="text-muted">{t('printTrial.help')}</p>
        <Button className="w-full" onClick={() => void printWhenFontsAreReady()}>
          {t('printTrial.print')}
        </Button>
      </div>

      <section aria-label={t('printTrial.preview')}>
        <SampleExam />
      </section>
    </main>
  );
}
