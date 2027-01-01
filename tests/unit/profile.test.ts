// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, expect, test } from 'vitest';
import { lastBackupText } from '@/features/backup/last-backup-text';
import {
  profileLastBackupSave,
  profileLogoDelete,
  profileLogoRead,
  profileLogoSave,
  profileRead,
  profileSave,
} from '@/features/profile/repository';
import { db } from '@/shared/lib/db';
import { storageErrorMessageKey } from '@/shared/lib/storage';

const DETAILS = {
  teacherName: ' أحمد ',
  schoolName: 'النور',
  authorityName: '',
  defaultDesignKey: 'calm',
  numeralSystem: 'latn',
  calendarSystem: 'hijri',
} as const;
const BACKUP_DATE = '2026-03-05T12:00:00.000Z';

beforeEach(async () => {
  await Promise.all([db.profiles.clear(), db.assets.clear()]);
});

test('starts empty, then saves trimmed details', async () => {
  expect(await profileRead()).toMatchObject({ teacherName: '', lastBackupAt: null });
  expect(await db.profiles.count()).toBe(0);

  await profileSave(DETAILS);
  expect(await profileRead()).toMatchObject({
    teacherName: 'أحمد',
    schoolName: 'النور',
    defaultDesignKey: 'calm',
  });
});

test('keeps one logo, which survives saving the details', async () => {
  const logo = {
    blob: new Blob(['x'], { type: 'image/png' }),
    width: 4,
    height: 4,
    altText: 'شعار',
  };
  await profileLogoSave(logo);
  await profileLogoSave({ ...logo, width: 8 });
  await profileSave(DETAILS);
  expect(await db.assets.count()).toBe(1);
  expect(await profileLogoRead()).toMatchObject({ width: 8, documentId: null });

  await profileLogoDelete();
  expect(await profileLogoRead()).toBeUndefined();
  expect(await db.assets.count()).toBe(0);
  expect(await profileRead()).toMatchObject({ teacherName: 'أحمد', logoAssetId: null });
});

test('recording a backup does not count as a change of the profile', async () => {
  await profileSave(DETAILS);
  const { updatedAt } = await profileRead();
  await profileLastBackupSave(BACKUP_DATE);
  expect(await profileRead()).toMatchObject({ updatedAt, lastBackupAt: BACKUP_DATE });

  await profileSave({ ...DETAILS, teacherName: 'سالم' });
  expect(await profileRead()).toMatchObject({ teacherName: 'سالم', lastBackupAt: BACKUP_DATE });
});

test('refuses names that are too long', async () => {
  const error: unknown = await profileSave({ ...DETAILS, teacherName: 'أ'.repeat(121) }).catch(
    (reason: unknown) => reason,
  );
  expect(storageErrorMessageKey(error)).toBe('storage.errorInvalid');
  expect(await db.profiles.count()).toBe(0);
});

test('recognises a full device, even inside an aborted transaction', () => {
  const quotaError = Object.assign(new Error('full'), { name: 'QuotaExceededError' });
  const abortError = Object.assign(new Error('aborted'), { name: 'AbortError', inner: quotaError });
  expect(storageErrorMessageKey(quotaError)).toBe('storage.errorQuota');
  expect(storageErrorMessageKey(abortError)).toBe('storage.errorQuota');
  expect(storageErrorMessageKey(new Error('other'))).toBe('storage.errorFailed');
});

test('reminds about a backup older than a month', () => {
  expect(lastBackupText(null)).toBe('لم تحفظ نسخة احتياطية بعد.');
  expect(lastBackupText(BACKUP_DATE, new Date('2026-03-20'))).toBe('آخر نسخة: ٥ مارس ٢٠٢٦');
  expect(lastBackupText(BACKUP_DATE, new Date('2026-05-20'))).toContain('يحسن أن تحفظ');
});
