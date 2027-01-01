import { DesignKeySchema } from './document';
import { IdSchema, TimestampSchema } from './record';
import { z } from './zod';

/** There is exactly one profile, so its id is fixed instead of random. */
export const PROFILE_ID = 'teacher';

export const PROFILE_NAME_MAX_LENGTH = 120;

const name = z.string().trim().max(PROFILE_NAME_MAX_LENGTH);

export const ProfileDetailsSchema = z.object({
  teacherName: name,
  schoolName: name,
  /** Ministry or education office printed at the top of official papers. */
  authorityName: name,
});

export const ProfileSchema = z.object({
  ...ProfileDetailsSchema.shape,
  id: z.literal(PROFILE_ID),
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
  logoAssetId: IdSchema.nullable(),
  defaultDesignKey: DesignKeySchema,
  numeralSystem: z.enum(['arab', 'latn']),
  calendarSystem: z.enum(['hijriAndGregorian', 'hijri', 'gregorian']),
  lastBackupAt: TimestampSchema.nullable(),
});

export type ProfileDetails = z.output<typeof ProfileDetailsSchema>;
export type ProfileRecord = z.output<typeof ProfileSchema>;
