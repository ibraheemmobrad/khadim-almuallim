import type { LoaderFunctionArgs } from 'react-router';
import { blockRead, documentRead, sectionList, sectionRead } from './repository';

// The router runs these before it opens a screen, so the previous screen stays until the next one
// is complete. Without them a screen would first be blank, and a screen reader silent. They read
// the latest saved records each time. Null means that the record no longer exists.

export async function documentLoader({ params }: LoaderFunctionArgs) {
  return (await documentRead(params.documentId ?? '')) ?? null;
}

export async function blockLoader({ params }: LoaderFunctionArgs) {
  return (await blockRead(params.blockId ?? '')) ?? null;
}

export async function chapterLoader({ params }: LoaderFunctionArgs) {
  const [section, sections] = await Promise.all([
    sectionRead(params.sectionId ?? ''),
    sectionList(params.documentId ?? ''),
  ]);
  return { section: section ?? null, sections };
}
