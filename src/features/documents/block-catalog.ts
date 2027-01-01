import type { ComponentType } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { BlockContent } from '@/shared/lib/schema';
import {
  AnswerSpaceIcon,
  CalloutIcon,
  HeadingIcon,
  ImageIcon,
  ListIcon,
  PageBreakIcon,
  ParagraphIcon,
  TableIcon,
} from '@/shared/ui';
import { tableColumnCount } from './table';

/** Block types that have an editor. Question and subject types join in later versions. */
export const BLOCK_TYPES = [
  'paragraph',
  'heading',
  'list',
  'table',
  'image',
  'callout',
  'answerSpace',
  'pageBreak',
] as const satisfies BlockContent['type'][];

export type BlockType = (typeof BLOCK_TYPES)[number];
export type EditableContent = Extract<BlockContent, { type: BlockType }>;

export const BLOCK_ICONS: Record<BlockType, ComponentType> = {
  paragraph: ParagraphIcon,
  heading: HeadingIcon,
  list: ListIcon,
  table: TableIcon,
  image: ImageIcon,
  callout: CalloutIcon,
  answerSpace: AnswerSpaceIcon,
  pageBreak: PageBreakIcon,
};

/** Content of a new block. Images are missing because they need a file and a description first. */
export const NEW_CONTENT: Record<Exclude<BlockType, 'image'>, EditableContent> = {
  paragraph: { type: 'paragraph', text: '' },
  heading: { type: 'heading', text: '', level: 1 },
  list: { type: 'list', items: [], isOrdered: false },
  table: {
    type: 'table',
    rows: [
      ['', ''],
      ['', ''],
    ],
    hasHeaderRow: true,
  },
  callout: { type: 'callout', tone: 'note', title: '', text: '' },
  answerSpace: { type: 'answerSpace', lineCount: 4 },
  pageBreak: { type: 'pageBreak' },
};

export function isEditableContent(content: BlockContent): content is EditableContent {
  return BLOCK_TYPES.some((type) => type === content.type);
}

/** True for texts that were added but never written. Tables may be left blank for students. */
export function isBlankText(content: EditableContent): boolean {
  return (
    !['table', 'image', 'answerSpace', 'pageBreak'].includes(content.type) &&
    blockSummaryText(content) === ''
  );
}

function joinTexts(texts: string[]): string {
  return texts.filter((text) => text.trim() !== '').join('، ');
}

/** The block's text in short, for the document's outline. Empty when nothing is written yet. */
export function blockSummaryText(content: EditableContent): string {
  switch (content.type) {
    case 'paragraph':
    case 'heading':
      return content.text.trim();
    case 'list':
      return joinTexts(content.items);
    case 'table': {
      const cells = joinTexts(content.rows.flat());
      if (cells === '') return '';
      const size = t('blocks.tableSummary', {
        rows: formatNumber(content.rows.length),
        columns: formatNumber(tableColumnCount(content.rows)),
      });
      return `${size}: ${cells}`;
    }
    case 'callout':
      return joinTexts([content.title, content.text]);
    case 'answerSpace':
      return t('blocks.answerSummary', { count: formatNumber(content.lineCount) });
    case 'image':
      return content.caption.trim();
    case 'pageBreak':
      return '';
  }
}
