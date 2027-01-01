import { documentAssetList, documentBlockList, sectionList } from '@/features/documents';
import { profileLogoRead, profileRead } from '@/features/profile';
import { quranRead, type QuranText } from '@/features/quran';
import type { AssetRecord, BlockRecord, ProfileRecord, SectionRecord } from '@/shared/lib/schema';

/** Everything on the paper besides the document record itself. */
export interface PaperContent {
  blocks: BlockRecord[];
  sections: SectionRecord[];
  assetsById: Map<string, AssetRecord>;
  profile: ProfileRecord;
  logo: AssetRecord | undefined;
  /** Undefined unless the document quotes the Quran, and null when its text did not load. */
  quran: readonly QuranText[] | null | undefined;
}

export async function paperContentRead(documentId: string): Promise<PaperContent> {
  const [blocks, sections, assets, profile, logo] = await Promise.all([
    documentBlockList(documentId),
    sectionList(documentId),
    documentAssetList(documentId),
    profileRead(),
    profileLogoRead(),
  ]);
  // Last, because live queries do not follow what is read after something other than the database.
  const hasQuran = blocks.some(({ content }) => content.type === 'quranVerses');
  const quran = hasQuran ? await quranRead().catch(() => null) : undefined;
  return {
    blocks,
    sections,
    assetsById: new Map(assets.map((asset) => [asset.id, asset])),
    profile,
    logo,
    quran,
  };
}
