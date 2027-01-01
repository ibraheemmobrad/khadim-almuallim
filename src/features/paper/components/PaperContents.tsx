import { useEffect, useRef } from 'react';
import { t } from '@/shared/lib/i18n';
import type { DocumentLook } from '@/shared/lib/schema';
import { pageNumbersRead } from '../page-numbers';
import type { ContentsEntry } from '../paper-book';
import type { PaperFormat } from '../paper-format';

interface PaperContentsProps {
  entries: ContentsEntry[];
  look: DocumentLook;
  format: PaperFormat;
}

/** The table of contents. Its page numbers are written when printing starts. */
export function PaperContents({ entries, look, format }: PaperContentsProps) {
  const contentsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function pageNumbersWrite(): void {
      const paper = contentsRef.current?.closest<HTMLElement>('.paper');
      if (!paper) return;
      const links = [...paper.querySelectorAll<HTMLElement>('.paper-contents a')];
      const ids = entries.map(({ targetId }) => targetId);
      const numbers = pageNumbersRead(paper, look, new Set(ids));
      for (const [index, link] of links.entries()) {
        const number = numbers.get(ids[index] ?? '');
        if (number === undefined) delete link.dataset.page;
        else link.dataset.page = format.number(number);
      }
    }
    window.addEventListener('beforeprint', pageNumbersWrite);
    return () => {
      window.removeEventListener('beforeprint', pageNumbersWrite);
    };
  }, [entries, look, format]);

  if (entries.length === 0) return null;
  return (
    <nav ref={contentsRef} className="paper-contents" aria-labelledby="paper-contents-title">
      <h2 id="paper-contents-title">{t('book.contents')}</h2>
      <ol>
        {entries.map(({ targetId, text, isChapter }) => (
          <li key={targetId} data-level={isChapter ? 'chapter' : 'heading'}>
            {/* A plain link, because PDF files turn it into a link to the page. */}
            <a
              href={`#${targetId}`}
              onClick={(event) => {
                // The address after # belongs to the router, so the move happens here.
                event.preventDefault();
                document.getElementById(targetId)?.focus();
              }}
            >
              <span>{text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
