import type { DocumentLook, ProfileRecord } from '@/shared/lib/schema';

interface PageLook extends DocumentLook {
  numeralSystem: ProfileRecord['numeralSystem'];
}

// Top, sides and bottom. The bottom also holds the page number.
const PAGE_MARGINS = {
  narrow: '10mm 10mm 14mm',
  normal: '16mm 15mm 18mm',
  wide: '22mm 24mm 24mm',
} as const;

const FRAME_COLORS: Partial<Record<DocumentLook['designKey'], string>> = {
  classic: '#b0906c',
  islamic: '#bd9a48',
};

const FRAME_PADDING = '5mm';

/** The @page rule of a document: paper size, margins, frame and page numbers. */
export function pageRule({ designKey, pageSettings, numeralSystem }: PageLook): string {
  const counterStyle = numeralSystem === 'arab' ? 'arabic-indic' : 'decimal';
  const frameColor = FRAME_COLORS[designKey];
  const frame = frameColor ? `border: 3pt double ${frameColor}; padding: ${FRAME_PADDING};` : '';
  return `@page {
    size: A4;
    margin: ${PAGE_MARGINS[pageSettings.margins]};
    ${frame}
    @bottom-center {
      content: counter(page, ${counterStyle});
      font: 11pt Amiri, serif;
      color: #444;
    }
  }`;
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
