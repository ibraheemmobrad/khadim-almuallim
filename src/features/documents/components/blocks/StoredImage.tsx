import { useLiveQuery } from 'dexie-react-hooks';
import { BlobImage } from '@/shared/ui';
import { assetRead } from '../../repository';

/** An image of the document with the description its teacher wrote. */
export function StoredImage({ assetId, className }: { assetId: string; className: string }) {
  const asset = useLiveQuery(() => assetRead(assetId), [assetId]);
  if (!asset) return null;
  return (
    <BlobImage
      blob={asset.blob}
      alt={asset.altText}
      width={asset.width}
      height={asset.height}
      className={className}
    />
  );
}
