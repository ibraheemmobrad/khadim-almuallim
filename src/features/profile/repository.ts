import { db } from '@/shared/lib/db';
import {
  PROFILE_ID,
  ProfileDetailsSchema,
  ProfileSchema,
  type ProfileDetails,
  type ProfileRecord,
} from '@/shared/lib/schema';
import { storagePersistRequest } from '@/shared/lib/storage';

function profileDefaultCreate(): ProfileRecord {
  // The oldest possible date lets any real profile from a backup win over an untouched one.
  const neverChanged = new Date(0).toISOString();
  return {
    id: PROFILE_ID,
    createdAt: neverChanged,
    updatedAt: neverChanged,
    teacherName: '',
    schoolName: '',
    authorityName: '',
    logoAssetId: null,
    defaultDesignKey: 'official',
    numeralSystem: 'arab',
    calendarSystem: 'hijriAndGregorian',
    lastBackupAt: null,
  };
}

/** Returns the stored profile, or an empty one before the first save. */
export async function profileRead(): Promise<ProfileRecord> {
  return (await db.profiles.get(PROFILE_ID)) ?? profileDefaultCreate();
}

export async function profileSave(details: ProfileDetails): Promise<void> {
  const parsed = ProfileDetailsSchema.parse(details);
  const updatedAt = new Date().toISOString();
  await db.transaction('rw', db.profiles, async () => {
    const stored = await db.profiles.get(PROFILE_ID);
    await db.profiles.put(
      ProfileSchema.parse({
        ...(stored ?? { ...profileDefaultCreate(), createdAt: updatedAt }),
        ...parsed,
        updatedAt,
      }),
    );
  });
  void storagePersistRequest();
}

/** Keeps updatedAt as it is: exporting a backup does not change the profile's content. */
export async function profileLastBackupSave(lastBackupAt: string): Promise<void> {
  await db.transaction('rw', db.profiles, async () => {
    await db.profiles.put(ProfileSchema.parse({ ...(await profileRead()), lastBackupAt }));
  });
}
