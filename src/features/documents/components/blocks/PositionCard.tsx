import { useState } from 'react';
import { t } from '@/shared/lib/i18n';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { Button, StatusMessage, type Status } from '@/shared/ui';
import type { MoveDirection } from '../../repository';

interface PositionCardProps {
  index: number;
  count: number;
  /** For example "العنصر ٢ من ٥". */
  positionText: (index: number) => string;
  /** Resolves to false when there is no place to move to. */
  onMove: (direction: MoveDirection) => Promise<boolean>;
}

/** Says where something stands among its neighbours, and moves it with buttons. */
export function PositionCard({ index, count, positionText, onMove }: PositionCardProps) {
  const [status, setStatus] = useState<Status | null>(null);

  async function handleMove(direction: MoveDirection): Promise<void> {
    setStatus(null);
    try {
      if (!(await onMove(direction))) return;
      const movedIndex = direction === 'up' ? index - 1 : index + 1;
      setStatus({
        tone: 'success',
        text: t('blocks.moved', { position: positionText(movedIndex) }),
      });
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <section aria-labelledby="position-heading" className="card bg-surface">
      <h2 id="position-heading" className="text-lg font-semibold">
        {positionText(index)}
      </h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button
          variant="tonal"
          aria-disabled={index === 0}
          onClick={() => void handleMove('up')}
          className="px-3 aria-disabled:opacity-60"
        >
          {t('blocks.moveUp')}
        </Button>
        <Button
          variant="tonal"
          aria-disabled={index === count - 1}
          onClick={() => void handleMove('down')}
          className="px-3 aria-disabled:opacity-60"
        >
          {t('blocks.moveDown')}
        </Button>
      </div>
      <StatusMessage status={status} />
    </section>
  );
}
