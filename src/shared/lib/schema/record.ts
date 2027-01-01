import { z } from './zod';

export const IdSchema = z.uuid();
export const TimestampSchema = z.iso.datetime();

/** Fields that every stored record has. */
export const recordShape = {
  id: IdSchema,
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
};

export interface RecordStamp {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export function recordStampCreate(): RecordStamp {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), createdAt: now, updatedAt: now };
}
