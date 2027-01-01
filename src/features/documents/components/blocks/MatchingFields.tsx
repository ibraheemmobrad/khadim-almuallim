import { useState } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { Button, StatusMessage, TextAreaField, TextField } from '@/shared/ui';
import type { BlockFieldsProps, ContentOf } from './block-fields-props';

const MIN_PAIRS = 2;
const MAX_PAIRS = 12;

/** One group of two fields per pair. */
export function MatchingFields({ content, onChange }: BlockFieldsProps<ContentOf<'matching'>>) {
  const [announcement, setAnnouncement] = useState('');
  const { pairs } = content;

  function changePair(index: number, changes: Partial<(typeof pairs)[number]>): void {
    onChange({
      ...content,
      pairs: pairs.map((pair, at) => (at === index ? { ...pair, ...changes } : pair)),
    });
  }

  return (
    <>
      <TextAreaField
        label={t('questions.prompt')}
        hint={t('questions.promptOptional')}
        value={content.prompt}
        onChange={(event) => {
          onChange({ ...content, prompt: event.target.value });
        }}
      />
      <p>{t('questions.pairHint')}</p>
      {pairs.map((pair, index) => {
        const number = formatNumber(index + 1);
        return (
          // Pairs have no identity of their own, and every field is controlled.
          <fieldset key={index} className="rounded-3xl bg-background p-4">
            <legend className="float-start mb-3 w-full text-lg font-bold">
              {t('questions.pair', { number })}
            </legend>
            <div className="clear-both space-y-4">
              <TextField
                label={t('questions.pairLeft')}
                value={pair.left}
                autoComplete="off"
                onChange={(event) => {
                  changePair(index, { left: event.target.value });
                }}
              />
              <TextField
                label={t('questions.pairRight')}
                value={pair.right}
                autoComplete="off"
                onChange={(event) => {
                  changePair(index, { right: event.target.value });
                }}
              />
              {pairs.length > MIN_PAIRS && (
                <Button
                  variant="tonal"
                  className="w-full"
                  onClick={() => {
                    onChange({ ...content, pairs: pairs.toSpliced(index, 1) });
                    setAnnouncement(t('questions.pairDeleted', { number }));
                  }}
                >
                  {t('questions.pairDelete', { number })}
                </Button>
              )}
            </div>
          </fieldset>
        );
      })}
      {pairs.length < MAX_PAIRS && (
        <Button
          variant="tonal"
          className="w-full"
          onClick={() => {
            onChange({ ...content, pairs: [...pairs, { left: '', right: '' }] });
            setAnnouncement(t('questions.pairAdded', { number: formatNumber(pairs.length + 1) }));
          }}
        >
          {t('questions.pairAdd')}
        </Button>
      )}
      <StatusMessage status={announcement ? { tone: 'success', text: announcement } : null} />
    </>
  );
}
