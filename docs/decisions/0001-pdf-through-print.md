# 1. Export PDF through the system print window

Status: accepted, pending confirmation on a real Android phone

## Context

Papers need correct Arabic shaping, selectable text and no heavy library or server.

## Decision

Papers are HTML with print CSS. `window.print()` opens the system window, where the user picks
"Save as PDF". The document title becomes the suggested file name.

## Consequences

- Chromium output was checked: real text, tagged structure, A4 pages, Arabic page numbers.
- The user takes an extra step in a system window. TalkBack use of it must be tested by a person.
- If the installed app cannot print on the teacher's phone, this decision must be revisited before
  Phase 3.
