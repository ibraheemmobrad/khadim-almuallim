import { chapterLabel } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { answerKeyBlocks } from '../paper-blocks';
import { contentsEntries, paperChapters, paperTargetId, type PaperChapter } from '../paper-book';
import type { PaperContent } from '../paper-content';
import type { PaperFormat } from '../paper-format';
import { PaperBlockList } from './PaperBlockList';
import { PaperContents } from './PaperContents';
import { PaperCover } from './PaperCover';
import { PaperHeader } from './PaperHeader';

interface PaperBookProps {
  document: Extract<DocumentRecord, { kind: 'book' }>;
  content: PaperContent;
  format: PaperFormat;
  isAnswerKey: boolean;
}

/** A book: cover, table of contents, then every chapter on a new page. */
export function PaperBook({ document, content, format, isAnswerKey }: PaperBookProps) {
  const { sections, blocks, assetsById, quran, profile, logo } = content;

  if (isAnswerKey) {
    return (
      <>
        <PaperHeader
          document={document}
          profile={profile}
          logo={logo}
          totalMarks={0}
          isAnswerKey
          format={format}
        />
        {paperChapters(sections, blocks, answerKeyBlocks).map((chapter) => (
          <section key={chapter.id} className="paper-key-chapter">
            {chapter.hasTitle && <h2>{chapterLabel(chapter)}</h2>}
            <PaperBlockList
              blocks={chapter.blocks}
              assetsById={assetsById}
              quran={quran}
              format={format}
              isAnswerKey
            />
          </section>
        ))}
      </>
    );
  }

  const chapters = paperChapters(sections, blocks);
  return (
    <>
      <PaperCover document={document} profile={profile} logo={logo} />
      <PaperContents
        entries={contentsEntries(chapters, chapterText)}
        look={document}
        format={format}
      />
      {chapters.map((chapter) => (
        <section key={chapter.id} className="paper-chapter">
          {chapter.hasTitle && <ChapterTitle chapter={chapter} format={format} />}
          <PaperBlockList
            blocks={chapter.blocks}
            assetsById={assetsById}
            quran={quran}
            format={format}
            isAnswerKey={false}
          />
        </section>
      ))}
    </>
  );

  function chapterText({ number, title }: PaperChapter): string {
    if (number === null) return title;
    const numberText = t('book.chapterNumber', { number: format.number(number) });
    return title === '' ? numberText : `${numberText}: ${title}`;
  }
}

function ChapterTitle({ chapter, format }: { chapter: PaperChapter; format: PaperFormat }) {
  const { id, number, title } = chapter;
  return (
    <h2 id={paperTargetId(id)} tabIndex={-1} className="paper-chapter-title">
      {number !== null && (
        <span className="paper-chapter-number">
          {t('book.chapterNumber', { number: format.number(number) })}
        </span>
      )}{' '}
      {title}
    </h2>
  );
}
