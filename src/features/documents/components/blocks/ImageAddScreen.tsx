import { useRef, useState, type SubmitEvent } from 'react';
import { t, type MessageKey } from '@/shared/lib/i18n';
import { imagePrepare, ImageUnreadableError, type PreparedImage } from '@/shared/lib/image';
import type { DocumentRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import {
  BlobImage,
  Button,
  FileButton,
  Screen,
  StatusMessage,
  TextField,
  useCloseScreen,
  type Status,
} from '@/shared/ui';
import { lastOpenedBlockSet } from '../../last-opened-block';
import { WithDocument } from '../WithDocument';
import { useBlockInsert } from './useBlockInsert';

export function ImageAddScreen() {
  return <WithDocument>{(document) => <ImageForm document={document} />}</WithDocument>;
}

function formText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

function ImageForm({ document }: { document: DocumentRecord }) {
  const documentPath = `/documents/${document.id}`;
  const closeScreen = useCloseScreen(documentPath);
  const { insertImage } = useBlockInsert(document.id);
  const altTextRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<PreparedImage | null>(null);
  const [hasAltTextError, setHasAltTextError] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);

  function showError(messageKey: MessageKey): void {
    setStatus({ tone: 'error', text: t(messageKey) });
  }

  async function handleFileChange(file: File | undefined): Promise<void> {
    if (!file) return;
    setStatus(null);
    try {
      setImage(await imagePrepare(file));
      setStatus({ tone: 'success', text: t('blocks.imageChosen', { name: file.name }) });
    } catch (error) {
      if (!(error instanceof ImageUnreadableError)) throw error;
      setImage(null);
      showError('blocks.imageUnreadable');
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const altText = formText(formData, 'altText');
    setHasAltTextError(altText === '');
    if (!image) {
      showError('blocks.imageRequired');
      return;
    }
    if (altText === '') {
      altTextRef.current?.focus();
      return;
    }
    try {
      const block = await insertImage({ ...image, altText }, formText(formData, 'caption'));
      lastOpenedBlockSet(block.id);
      closeScreen();
    } catch (error) {
      showError(storageErrorMessageKey(error));
    }
  }

  return (
    <Screen title={t('blocks.imageAddTitle')} backTo={documentPath}>
      <form noValidate onSubmit={(event) => void handleSubmit(event)}>
        <div className="card space-y-6 bg-surface">
          {image && (
            <BlobImage
              blob={image.blob}
              alt=""
              className="mx-auto max-h-64 w-auto rounded-2xl bg-white"
            />
          )}
          <FileButton
            label={t('blocks.imageChoose')}
            accept="image/*"
            onChange={(event) => void handleFileChange(event.currentTarget.files?.[0])}
          />
          <TextField
            ref={altTextRef}
            name="altText"
            label={t('blocks.altText')}
            hint={t('blocks.altHint')}
            error={hasAltTextError ? t('blocks.altRequired') : undefined}
            maxLength={1000}
            required
            autoComplete="off"
          />
          <TextField
            name="caption"
            label={t('blocks.caption')}
            hint={t('blocks.captionHint')}
            maxLength={1000}
            autoComplete="off"
          />
        </div>
        <Button type="submit" className="mt-6 w-full">
          {t('blocks.imageAdd')}
        </Button>
        <StatusMessage status={status} />
      </form>
    </Screen>
  );
}
