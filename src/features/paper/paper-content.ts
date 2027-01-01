import { documentAssetList, documentBlockList, sectionList } from '@/features/documents';
import { profileLogoRead, profileRead } from '@/features/profile';
import type { AssetRecord, BlockRecord, ProfileRecord, SectionRecord } from '@/shared/lib/schema';

/** Everything on the paper besides the document record itself. */
export interface PaperContent {
  blocks: BlockRecord[];
  sections: SectionRecord[];
  assetsById: Map<string, AssetRecord>;
  profile: ProfileRecord;
  logo: AssetRecord | undefined;
}

export async function paperContentRead(documentId: string): Promise<PaperContent> {
  const [blocks, sections, assets, profile, logo] = await Promise.all([
    documentBlockList(documentId),
    sectionList(documentId),
    documentAssetList(documentId),
    profileRead(),
    profileLogoRead(),
  ]);
  return {
    blocks,
    sections,
    assetsById: new Map(assets.map((asset) => [asset.id, asset])),
    profile,
    logo,
  };
}
