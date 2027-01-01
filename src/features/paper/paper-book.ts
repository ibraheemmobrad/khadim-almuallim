import { chaptersOf, type Chapter } from '@/features/documents';
import type { BlockRecord, SectionRecord } from '@/shared/lib/schema';
import { paperBlocks, type PaperBlock } from './paper-blocks';

export interface PaperChapter extends Omit<Chapter, 'blocks'> {
  blocks: PaperBlock[];
  /** False for a book that is one untitled text, which needs no chapter heading. */
  hasTitle: boolean;
}

/** The chapters that reach the paper: those with something written in them. */
export function paperChapters(
  sections: SectionRecord[],
  blocks: BlockRecord[],
  blocksSelect: (blocks: BlockRecord[]) => PaperBlock[] = paperBlocks,
): PaperChapter[] {
  const chapters = chaptersOf(sections, blocks);
  return chapters
    .map((chapter) => ({
      ...chapter,
      blocks: blocksSelect(chapter.blocks),
      hasTitle: chapters.length > 1 || chapter.title !== '',
    }))
    .filter((chapter) => chapter.blocks.length > 0);
}

export interface ContentsEntry {
  /** Id of the element on the paper that the entry leads to. */
  targetId: string;
  text: string;
  isChapter: boolean;
}

export function paperTargetId(recordId: string): string {
  return `paper-${recordId}`;
}

const MIN_ENTRIES = 2;

/** The table of contents: chapters with their main headings. Empty when it would be pointless. */
export function contentsEntries(
  chapters: PaperChapter[],
  chapterText: (chapter: PaperChapter) => string,
): ContentsEntry[] {
  const entries = chapters.flatMap((chapter): ContentsEntry[] => [
    ...(chapter.hasTitle
      ? [{ targetId: paperTargetId(chapter.id), text: chapterText(chapter), isChapter: true }]
      : []),
    ...chapter.blocks.flatMap(({ id, content }) =>
      content.type === 'heading' && content.level === 1
        ? [{ targetId: paperTargetId(id), text: content.text, isChapter: false }]
        : [],
    ),
  ]);
  return entries.length < MIN_ENTRIES ? [] : entries;
}
