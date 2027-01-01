import type { RefObject } from 'react';
import { t } from '@/shared/lib/i18n';
import { Button, PrintIcon } from '@/shared/ui';
import { paperPrint } from '../paper-print';

/** Opens the print window for the given paper, and explains what to do there. */
export function PrintButton({ paperRef }: { paperRef: RefObject<HTMLElement | null> }) {
  return (
    <div className="space-y-4 print:hidden">
      <p id="print-help" className="text-muted">
        {t('paper.help')}
      </p>
      <Button
        className="w-full"
        aria-describedby="print-help"
        onClick={() => {
          if (paperRef.current) void paperPrint(paperRef.current);
        }}
      >
        <PrintIcon />
        {t('paper.print')}
      </Button>
    </div>
  );
}
