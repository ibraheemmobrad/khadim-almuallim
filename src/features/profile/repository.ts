import { db } from '@/shared/lib/db';
import {
  AssetSchema,
  PROFILE_ID,
  ProfileDetailsSchema,
  ProfileSchema,
  recordStampCreate,
  type AssetRecord,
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
  await profileChange(ProfileDetailsSchema.parse(details));
  void storagePersistRequest();
}

async function profileChange(
  changes: Partial<Omit<ProfileRecord, 'id' | 'createdAt' | 'updatedAt'>>,
): Promise<void> {
  const updatedAt = new Date().toISOString();
  await db.transaction('rw', db.profiles, async () => {
    const stored = await db.profiles.get(PROFILE_ID);
    await db.profiles.put(
      ProfileSchema.parse({
        ...(stored ?? { ...profileDefaultCreate(), createdAt: updatedAt }),
        ...changes,
        updatedAt,
      }),
    );
  });
}

export type LogoInput = Pick<AssetRecord, 'blob' | 'width' | 'height' | 'altText'>;

export async function profileLogoRead(): Promise<AssetRecord | undefined> {
  const { logoAssetId } = await profileRead();
  return logoAssetId === null ? undefined : db.assets.get(logoAssetId);
}

/** Stores the logo in place of the previous one. */
export async function profileLogoSave(input: LogoInput): Promise<void> {
  const asset = AssetSchema.parse({
    ...input,
    ...recordStampCreate(),
    documentId: null,
    mimeType: input.blob.type,
  });
  await db.transaction('rw', db.profiles, db.assets, async () => {
    const { logoAssetId } = await profileRead();
    if (logoAssetId !== null) await db.assets.delete(logoAssetId);
    await db.assets.add(asset);
    await profileChange({ logoAssetId: asset.id });
  });
  void storagePersistRequest();
}

export async function profileLogoDelete(): Promise<void> {
  await db.transaction('rw', db.profiles, db.assets, async () => {
    const { logoAssetId } = await profileRead();
    if (logoAssetId === null) return;
    await db.assets.delete(logoAssetId);
    await profileChange({ logoAssetId: null });
  });
}

/** Keeps updatedAt as it is: exporting a backup does not change the profile's content. */
export async function profileLastBackupSave(lastBackupAt: string): Promise<void> {
  await db.transaction('rw', db.profiles, async () => {
    await db.profiles.put(ProfileSchema.parse({ ...(await profileRead()), lastBackupAt }));
  });
}
