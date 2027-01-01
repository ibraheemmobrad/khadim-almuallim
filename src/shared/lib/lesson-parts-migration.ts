/** The parts that version 3 added to lesson plans. Never change them: they describe that version. */
const NEW_PARTS = {
  objectives: '',
  aids: '',
  warmUp: '',
  procedures: '',
  assessment: '',
  homework: '',
};

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

/** Brings a document of version 2 to version 3, for the database and for backup files. */
export function lessonPartsAdd(document: unknown): unknown {
  if (!isObject(document) || !('kind' in document) || !('details' in document)) return document;
  const { kind, details } = document;
  if (kind !== 'lessonPlan' || !isObject(details)) return document;
  return { ...document, details: { ...NEW_PARTS, ...details } };
}

/** The same for the whole content of a backup file. */
export function backupLessonPartsAdd(backup: unknown): unknown {
  if (!isObject(backup) || !('documents' in backup) || !Array.isArray(backup.documents)) {
    return backup;
  }
  return { ...backup, documents: backup.documents.map(lessonPartsAdd) };
}
