# 5. Count the pages of the table of contents ourselves

Status: accepted

## Context

A printed book needs page numbers in its table of contents. CSS has `target-counter()` for this, but
Chromium does not support it, although `CSS.supports()` says yes when `attr()` is inside. A PDF
library would be large and would replace the print window (ADR 1).

## Decision

On `beforeprint`, `page-numbers.ts` applies the print styles to the paper and lays each chapter out
in columns as large as the content area of a page. The browser breaks columns as it breaks pages, so
the column of a heading is its page. The paper is restored before the next frame is drawn.

Differences between columns and pages are handled explicitly:

- Chromium rounds the content area of a page up to whole pixels.
- Printed tables repeat a header of up to a quarter of the page, so copies are added for measuring.
- Content wider than the page makes the browser shrink every page, so nothing may stick out.

Browsers that do not print page numbers (before Chromium 131) get no numbers in the contents either.

## Consequences

- A change in how Chromium breaks pages can make the numbers wrong. `book.spec.ts` compares them with
  the real pages of a PDF.
- Measuring takes under half a second for a book of 40 pages on a processor slowed four times.
