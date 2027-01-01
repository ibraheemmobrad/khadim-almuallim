import { IdSchema, recordShape } from './record';
import { z } from './zod';

/** Everything about an image except its bytes, which backups store in another form. */
export const assetMetadataShape = {
  ...recordShape,
  /** Null for the teacher's logo, which belongs to the profile. */
  documentId: IdSchema.nullable(),
  // SVG is left out because it can carry scripts.
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp']),
  width: z.int().min(1),
  height: z.int().min(1),
  altText: z.string().trim().min(1).max(1000),
};

export const AssetSchema = z.object({ ...assetMetadataShape, blob: z.instanceof(Blob) });

export type AssetRecord = z.output<typeof AssetSchema>;
