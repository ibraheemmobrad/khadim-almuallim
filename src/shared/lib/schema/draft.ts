import { IdSchema, recordShape } from './record';
import { z } from './zod';

/** Questions typed as plain text and not yet added to their document. At most one per document. */
export const DraftSchema = z.object({
  ...recordShape,
  documentId: IdSchema,
  text: z.string().max(200_000),
});

export type DraftRecord = z.output<typeof DraftSchema>;
