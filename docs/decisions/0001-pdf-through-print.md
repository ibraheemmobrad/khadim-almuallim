# 1. Export PDF through the system print window

Status: accepted. The owner confirmed that it works on the teacher's Android phone.

## Context

Papers need correct Arabic shaping, selectable text and no heavy library or server.

## Decision

Papers are HTML with print CSS. `window.print()` opens the system window, where the user picks
"Save as PDF". The document title becomes the suggested file name.

## Consequences

- Chromium output was checked: real text, tagged structure, A4 pages, Arabic page numbers.
- The user takes an extra step in a system window.
