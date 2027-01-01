import type { DocumentLook } from '@/shared/lib/schema';
import { pageContentSize } from './paper-page';

const COVER_PAGES = 1;

/** Absorbs rounding where a column begins, in pixels. */
const EDGE_TOLERANCE = 0.5;

/** Chromium does not repeat a header that is taller than this part of the page. */
const MAX_REPEATED_HEADER = 1 / 4;

/**
 * Browsers that cannot print page numbers ignore the page frame too, so the pages counted here
 * would not be theirs.
 */
const canPrintPageNumbers = 'CSSMarginRule' in globalThis;

/**
 * Finds the page that each element of a book will be printed on. No browser can write these
 * numbers by itself, so the paper is laid out for a moment in columns as large as its pages. The
 * browser breaks columns as it breaks pages. Everything happens before the next frame is drawn.
 */
export function pageNumbersRead(
  paper: HTMLElement,
  look: DocumentLook,
  targetIds: Set<string>,
): Map<string, number> {
  const numbers = new Map<string, number>();
  if (!canPrintPageNumbers) return numbers;
  const { width: pageWidth, height: pageHeight } = pageContentSize(look);
  const printStylesRestore = printStylesApply();
  paper.dataset.measuring = '';
  paper.style.setProperty('--page-width', `${String(pageWidth)}px`);
  paper.style.setProperty('--page-height', `${String(pageHeight)}px`);
  const repeatedRows: Element[] = [];
  // Everything after the cover starts on a new page, so each part is laid out alone. That keeps
  // the many layouts of a book full of tables quick.
  const parts = [...paper.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && !child.classList.contains('paper-cover'),
  );
  for (const part of parts) part.hidden = true;
  let pagesBefore = COVER_PAGES;
  try {
    for (const part of parts) {
      part.hidden = false;
      const { right, width } = paper.getBoundingClientRect();
      // Columns follow each other from right to left.
      const columnOf = (box: DOMRect) => Math.floor((right - box.right + EDGE_TOLERANCE) / width);
      for (const table of part.querySelectorAll('table')) {
        repeatedRows.push(...headerRowsRepeat(table, pageHeight, columnOf));
      }
      for (const element of part.querySelectorAll('[id]')) {
        const [box] = element.getClientRects();
        if (box && targetIds.has(element.id)) {
          numbers.set(element.id, pagesBefore + columnOf(box) + 1);
        }
      }
      pagesBefore += Math.round((right - part.getBoundingClientRect().left) / width);
      part.hidden = true;
    }
  } finally {
    for (const row of repeatedRows) row.remove();
    for (const part of parts) part.hidden = false;
    delete paper.dataset.measuring;
    paper.style.removeProperty('--page-width');
    paper.style.removeProperty('--page-height');
    printStylesRestore();
  }
  return numbers;
}

/**
 * Printed tables repeat their header on every page, but tables in columns do not. Adds the missing
 * rows and returns them, to be removed after measuring.
 */
function headerRowsRepeat(
  table: HTMLTableElement,
  pageHeight: number,
  columnOf: (box: DOMRect) => number,
): Element[] {
  const header = table.tHead;
  const headerRow = header?.rows[0];
  const headerCell = headerRow?.cells[0];
  if (
    !headerRow ||
    !headerCell ||
    headerRow.getBoundingClientRect().height > pageHeight * MAX_REPEATED_HEADER
  )
    return [];
  // Above the rows of a later page, a header also takes the half of its border that it shares.
  const borderWidth = Number.parseFloat(getComputedStyle(headerCell).borderBlockEndWidth);
  const height = headerRow.getBoundingClientRect().height + borderWidth / 2;
  const added: Element[] = [];
  let column = columnOf(headerRow.getBoundingClientRect());
  // A copy of the list, because the original would also go through the added rows.
  for (const row of [...(table.tBodies[0]?.rows ?? [])]) {
    // Read again for every row, because each added row moves those after it.
    const rowColumn = columnOf(row.getBoundingClientRect());
    if (rowColumn === column) continue;
    column = rowColumn;
    const copy = headerRow.cloneNode(true) as HTMLTableRowElement;
    copy.dataset.repeated = '';
    copy.style.blockSize = `${String(height)}px`;
    row.before(copy);
    added.push(copy);
  }
  return added;
}

/** Makes the print styles count on the screen too, until the returned function is called. */
function printStylesApply(): () => void {
  const printRules = [...document.styleSheets].flatMap((sheet) => printRulesOf(sheet.cssRules));
  for (const { media } of printRules) media.mediaText = 'all';
  return () => {
    for (const { media } of printRules) media.mediaText = 'print';
  };
}

function printRulesOf(rules: CSSRuleList): CSSMediaRule[] {
  return [...rules].flatMap((rule) => {
    if (rule instanceof CSSMediaRule && rule.media.mediaText === 'print') return [rule];
    return rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule
      ? printRulesOf(rule.cssRules)
      : [];
  });
}
