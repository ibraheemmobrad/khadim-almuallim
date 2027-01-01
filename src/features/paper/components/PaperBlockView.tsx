import { t } from '@/shared/lib/i18n';
import type { EditableContent } from '@/features/documents';
import type { AssetRecord } from '@/shared/lib/schema';
import { BlobImage } from '@/shared/ui';
import type { PaperFormat } from '../paper-format';

interface PaperBlockViewProps {
  content: EditableContent;
  assetsById: Map<string, AssetRecord>;
  format: PaperFormat;
}

const TONE_LABEL_KEYS = {
  note: 'blocks.toneNote',
  definition: 'blocks.toneDefinition',
  warning: 'blocks.toneWarning',
} as const;

/** One block as it appears on paper. */
export function PaperBlockView({ content, assetsById, format }: PaperBlockViewProps) {
  switch (content.type) {
    case 'heading':
      return content.level === 1 ? <h3>{content.text}</h3> : <h4>{content.text}</h4>;
    case 'paragraph':
      return <p className="paper-text">{content.text}</p>;
    case 'list': {
      const ListTag = content.isOrdered ? 'ol' : 'ul';
      return (
        <ListTag>
          {content.items.map((item, index) => (
            <li key={index}>
              <bdi>{item}</bdi>
            </li>
          ))}
        </ListTag>
      );
    }
    case 'table':
      return <PaperTable content={content} />;
    case 'image': {
      const asset = assetsById.get(content.assetId);
      if (!asset) return null;
      return (
        <figure>
          <BlobImage
            blob={asset.blob}
            alt={asset.altText}
            width={asset.width}
            height={asset.height}
          />
          {content.caption.trim() !== '' && <figcaption>{content.caption}</figcaption>}
        </figure>
      );
    }
    case 'callout':
      return (
        <div className="paper-callout" data-tone={content.tone}>
          <p className="paper-callout-title">
            {[t(TONE_LABEL_KEYS[content.tone]), content.title.trim()]
              .filter((part) => part !== '')
              .join(': ')}
          </p>
          {content.text.trim() !== '' && <p className="paper-text">{content.text}</p>}
        </div>
      );
    case 'answerSpace':
      return (
        <div
          role="img"
          aria-label={t('paper.answerSpace', { count: format.number(content.lineCount) })}
        >
          {Array.from({ length: content.lineCount }, (_, line) => (
            <div key={line} className="paper-answer-line" />
          ))}
        </div>
      );
    case 'pageBreak':
      return <div className="paper-page-break" />;
  }
}

function PaperTable({ content }: { content: Extract<EditableContent, { type: 'table' }> }) {
  const headerRow = content.hasHeaderRow ? content.rows[0] : undefined;
  const bodyRows = headerRow ? content.rows.slice(1) : content.rows;
  return (
    <table>
      {headerRow && (
        <thead>
          <tr>
            {headerRow.map((cell, index) =>
              // Screen readers would announce an empty header with every cell below it.
              cell.trim() === '' ? (
                <td key={index} />
              ) : (
                <th key={index} scope="col">
                  {cell}
                </th>
              ),
            )}
          </tr>
        </thead>
      )}
      <tbody>
        {bodyRows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, index) => (
              <td key={index}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
