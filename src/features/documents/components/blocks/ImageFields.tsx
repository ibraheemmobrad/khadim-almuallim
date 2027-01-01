import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { t } from '@/shared/lib/i18n';
import type { AssetRecord, BlockContent } from '@/shared/lib/schema';
import { TextField } from '@/shared/ui';
import { assetAltTextUpdate, assetRead } from '../../repository';
import { useAutosave } from '../../useAutosave';
import { AutosaveStatus } from './AutosaveStatus';
import { StoredImage } from './StoredImage';

type ImageContent = Extract<BlockContent, { type: 'image' }>;

interface ImageFieldsProps {
  content: ImageContent;
  onChange: (content: ImageContent) => void;
}

export function ImageFields({ content, onChange }: ImageFieldsProps) {
  const asset = useLiveQuery(() => assetRead(content.assetId), [content.assetId]);

  return (
    <>
      <StoredImage
        assetId={content.assetId}
        className="mx-auto max-h-64 w-auto rounded-2xl bg-white"
      />
      {asset && <AltTextField asset={asset} />}
      <TextField
        label={t('blocks.caption')}
        hint={t('blocks.captionHint')}
        value={content.caption}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, caption: event.target.value });
        }}
      />
    </>
  );
}

/** The description belongs to the image itself, so it is saved apart from the block. */
function AltTextField({ asset }: { asset: AssetRecord }) {
  const [altText, setAltText] = useState(asset.altText);
  const { autosaver, autosaveState } = useAutosave((text: string) =>
    assetAltTextUpdate(asset.id, text),
  );
  const isMissing = altText.trim() === '';

  return (
    <div>
      <TextField
        label={t('blocks.altText')}
        hint={t('blocks.altHint')}
        error={isMissing ? t('blocks.altRequired') : undefined}
        value={altText}
        maxLength={1000}
        required
        autoComplete="off"
        onChange={(event) => {
          setAltText(event.target.value);
          if (event.target.value.trim() === '') autosaver.cancel();
          else autosaver.schedule(event.target.value);
        }}
      />
      {autosaveState.name === 'failed' && <AutosaveStatus state={autosaveState} />}
    </div>
  );
}
