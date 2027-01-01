import { IdSchema, recordShape } from './record';
import { z } from './zod';

/** A book chapter or a part of an exam. Every document has at least one. */
export const SectionSchema = z.object({
  ...recordShape,
  documentId: IdSchema,
  title: z.string().max(200),
  position: z.int().min(0),
});

export type SectionRecord = z.output<typeof SectionSchema>;
