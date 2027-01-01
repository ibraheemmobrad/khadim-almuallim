import type { DocumentLook, ProfileRecord } from '@/shared/lib/schema';

interface PageLook extends DocumentLook {
  numeralSystem: ProfileRecord['numeralSystem'];
}

const A4_MM = { width: 210, height: 297 };

// Top, sides and bottom in millimetres. The bottom also holds the page number.
const PAGE_MARGINS_MM = {
  narrow: [10, 10, 14],
  normal: [16, 15, 18],
  wide: [22, 24, 24],
} as const;

const FRAME_COLORS: Partial<Record<DocumentLook['designKey'], string>> = {
  classic: '#b0906c',
  islamic: '#bd9a48',
};

// The height of the cover in paper.css counts on this margin.
const COVER_MARGIN = '12mm';

const FRAME_PADDING_MM = 5;
const FRAME_BORDER_PT = 3;
const MM_PER_PT = 25.4 / 72;
const PIXELS_PER_MM = 96 / 25.4;

/** The @page rule of a document: paper size, margins, frame and page numbers. */
export function pageRule({ designKey, pageSettings, numeralSystem }: PageLook): string {
  const counterStyle = numeralSystem === 'arab' ? 'arabic-indic' : 'decimal';
  const frameColor = FRAME_COLORS[designKey];
  const frame = frameColor
    ? `border: ${String(FRAME_BORDER_PT)}pt double ${frameColor}; padding: ${String(FRAME_PADDING_MM)}mm;`
    : '';
  return `@page {
    size: A4;
    margin: ${PAGE_MARGINS_MM[pageSettings.margins].map((margin) => `${String(margin)}mm`).join(' ')};
    ${frame}
    @bottom-center {
      content: counter(page, ${counterStyle});
      font: 11pt Amiri, serif;
      color: #444;
    }
  }
  @page cover {
    margin: ${COVER_MARGIN};
    ${frameColor ? 'border: none; padding: 0;' : ''}
    @bottom-center {
      content: none;
    }
  }`;
}

/** Chromium prints on whole pixels and rounds them up. */
function pixelsOf(millimetres: number): number {
  return Math.ceil(millimetres * PIXELS_PER_MM);
}

/** The room, in pixels, that the margins and the frame leave for the content of a page. */
export function pageContentSize({ designKey, pageSettings }: DocumentLook): {
  width: number;
  height: number;
} {
  const [top, side, bottom] = PAGE_MARGINS_MM[pageSettings.margins];
  const frame = FRAME_COLORS[designKey] ? FRAME_PADDING_MM + FRAME_BORDER_PT * MM_PER_PT : 0;
  return {
    width: pixelsOf(A4_MM.width - 2 * (side + frame)),
    height: pixelsOf(A4_MM.height - top - bottom - 2 * frame),
  };
}

/**
 * Applies the rule to the whole app until the returned function is called. Stylesheets cannot do
 * this alone, because @page reads neither variables nor the state of an element.
 */
export function pageRuleApply(rule: string): () => void {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(rule);
  document.adoptedStyleSheets.push(sheet);
  return () => {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
  };
}
