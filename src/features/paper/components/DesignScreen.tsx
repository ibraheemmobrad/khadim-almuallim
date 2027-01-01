import { useState } from 'react';
import { WithDocument, documentLookUpdate } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import { DESIGN_KEYS, type DocumentLook, type DocumentRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { Screen, SelectField, StatusMessage, type Status } from '@/shared/ui';
import './paper.css';

const FONT_SCALES = [
  { fontScale: 'normal', labelKey: 'design.scaleNormal' },
  { fontScale: 'large', labelKey: 'design.scaleLarge' },
  { fontScale: 'extraLarge', labelKey: 'design.scaleExtraLarge' },
] as const;

const MARGINS = [
  { margins: 'narrow', labelKey: 'design.marginsNarrow' },
  { margins: 'normal', labelKey: 'design.marginsNormal' },
  { margins: 'wide', labelKey: 'design.marginsWide' },
] as const;

export function DesignScreen() {
  return (
    <WithDocument>
      {(document) => (
        <Screen title={t('design.title')} backTo={`/documents/${document.id}/export`}>
          <LookFields key={document.id} document={document} />
        </Screen>
      )}
    </WithDocument>
  );
}

function LookFields({ document }: { document: DocumentRecord }) {
  const [look, setLook] = useState<DocumentLook>({
    designKey: document.designKey,
    pageSettings: document.pageSettings,
  });
  const [status, setStatus] = useState<Status | null>(null);

  async function changeLook(nextLook: DocumentLook): Promise<void> {
    setLook(nextLook);
    setStatus(null);
    try {
      await documentLookUpdate(document.id, nextLook);
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  function changePage(settings: Partial<DocumentLook['pageSettings']>): void {
    void changeLook({ ...look, pageSettings: { ...look.pageSettings, ...settings } });
  }

  return (
    <>
      <p className="text-muted">{t('design.autosave')}</p>
      <StatusMessage status={status} />
      <fieldset className="min-w-0">
        <legend className="float-start mb-4 w-full text-xl font-semibold">
          {t('design.choose')}
        </legend>
        <div className="clear-both grid gap-2">
          {DESIGN_KEYS.map((designKey) => (
            <label
              key={designKey}
              className="pressable flex cursor-pointer items-center gap-4 rounded-3xl border-3 border-transparent bg-surface p-4 has-checked:border-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary-strong"
            >
              <span className="paper-swatch" data-design={designKey}>
                <span />
                <span />
                <span />
                <span />
              </span>
              <span className="min-w-0 flex-1">
                <span id={`design-${designKey}`} className="block text-lg font-semibold">
                  {t(`designNames.${designKey}`)}
                </span>
                <span id={`design-${designKey}-description`} className="block text-sm">
                  {t(`designDescriptions.${designKey}`)}
                </span>
              </span>
              <input
                type="radio"
                name="design"
                // The name alone is the label, so that the description is read after it.
                aria-labelledby={`design-${designKey}`}
                aria-describedby={`design-${designKey}-description`}
                checked={look.designKey === designKey}
                onChange={() => void changeLook({ ...look, designKey })}
                className="size-[24px] shrink-0 accent-primary outline-none"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <section aria-labelledby="layout-heading" className="card space-y-6 bg-surface">
        <h2 id="layout-heading" className="text-xl font-semibold">
          {t('design.layout')}
        </h2>
        <SelectField
          label={t('design.fontScale')}
          value={look.pageSettings.fontScale}
          onChange={({ target }) => {
            const selected = FONT_SCALES.find(({ fontScale }) => fontScale === target.value);
            if (selected) changePage({ fontScale: selected.fontScale });
          }}
        >
          {FONT_SCALES.map(({ fontScale, labelKey }) => (
            <option key={fontScale} value={fontScale}>
              {t(labelKey)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('design.margins')}
          value={look.pageSettings.margins}
          onChange={({ target }) => {
            const selected = MARGINS.find(({ margins }) => margins === target.value);
            if (selected) changePage({ margins: selected.margins });
          }}
        >
          {MARGINS.map(({ margins, labelKey }) => (
            <option key={margins} value={margins}>
              {t(labelKey)}
            </option>
          ))}
        </SelectField>
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input
            type="checkbox"
            checked={look.pageSettings.hasHeader}
            onChange={(event) => {
              changePage({ hasHeader: event.target.checked });
            }}
            className="size-6 shrink-0 accent-primary"
          />
          {t('design.hasHeader')}
        </label>
      </section>
    </>
  );
}
