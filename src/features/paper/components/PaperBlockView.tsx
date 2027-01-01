import { EquationView } from '@/features/math';
import { ayahRangeText, QuranVerses } from '@/features/quran';
import { t } from '@/shared/lib/i18n';
import type { EditableContent, QuestionContent } from '@/features/documents';
import type { AssetRecord } from '@/shared/lib/schema';
import { BlobImage } from '@/shared/ui';
import type { PaperContent } from '../paper-content';
import type { PaperFormat } from '../paper-format';
import { paperTargetId } from '../paper-book';
import { isLatinText } from '../text-direction';
import { AnswerLines } from './AnswerLines';
import { PaperSubject } from './PaperSubject';

interface PaperBlockViewProps {
  id: string;
  content: Exclude<EditableContent, QuestionContent>;
  assetsById: Map<string, AssetRecord>;
  quran: PaperContent['quran'];
  format: PaperFormat;
}

/** Quotations longer than this may be divided between two pages. */
const LONG_AYAH_COUNT = 5;

const TONE_LABEL_KEYS = {
  note: 'blocks.toneNote',
  definition: 'blocks.toneDefinition',
  warning: 'blocks.toneWarning',
} as const;

/** One block as it appears on paper. */
export function PaperBlockView({ id, content, assetsById, quran, format }: PaperBlockViewProps) {
  switch (content.type) {
    case 'heading':
      return content.level === 1 ? (
        // The table of contents of a book leads here.
        <h3 id={paperTargetId(id)} tabIndex={-1}>
          {content.text}
        </h3>
      ) : (
        <h4>{content.text}</h4>
      );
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
      return <AnswerLines lineCount={content.lineCount} format={format} />;
    case 'pageBreak':
      return <div className="paper-page-break" />;
    case 'passage':
      return (
        <div className="paper-passage">
          {content.title.trim() !== '' && <p className="paper-passage-title">{content.title}</p>}
          <p className="paper-text">{content.text}</p>
        </div>
      );
    case 'quranVerses':
      return (
        <figure
          className="paper-quran"
          data-long={content.lastAyah - content.firstAyah >= LONG_AYAH_COUNT || undefined}
        >
          {quran ? (
            <QuranVerses quran={quran} range={content} numberText={format.number} />
          ) : (
            <p>{t('quran.loadFailed')}</p>
          )}
          <figcaption>{`[${ayahRangeText(content, format.number)}]`}</figcaption>
        </figure>
      );
    case 'equation':
      return <EquationView equation={content} numeralSystem={format.numeralSystem} />;
    case 'poetry':
      return <PaperPoetry content={content} />;
    default:
      return <PaperSubject content={content} />;
  }
}

function PaperPoetry({ content }: { content: Extract<EditableContent, { type: 'poetry' }> }) {
  return (
    <figure className="paper-poetry">
      {content.verses.map(({ firstHalf, secondHalf }, index) => (
        <p key={index}>
          <span>{firstHalf}</span> <span>{secondHalf}</span>
        </p>
      ))}
      {content.poet.trim() !== '' && <figcaption>{content.poet}</figcaption>}
    </figure>
  );
}

/** Undefined keeps the direction of the table, which also suits cells that hold only numbers. */
function cellDirection(text: string): 'ltr' | undefined {
  return isLatinText(text) ? 'ltr' : undefined;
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
                <th key={index} scope="col" dir={cellDirection(cell)}>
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
              <td key={index} dir={cellDirection(cell)}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
