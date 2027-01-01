import type { BlockContent } from '@/shared/lib/schema';

export type ContentOf<Type extends BlockContent['type']> = Extract<BlockContent, { type: Type }>;

export interface BlockFieldsProps<Content extends BlockContent> {
  content: Content;
  onChange: (content: Content) => void;
}
