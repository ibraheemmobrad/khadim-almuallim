# 3. Amiri is the paper font

Status: accepted

## Context

PDF files should be readable by screen readers, so the text inside them must survive export.
Noto Naskh Arabic draws letters and dots as separate glyphs. Text extracted from its PDFs had
spaces inside words and missing letters, with both the variable and the static font.

## Decision

Papers use Amiri, whose extracted text was almost entirely intact in the same test.

## Consequences

Before adding any paper font, export a PDF with it and compare `pdftotext` output with the source.
The app interface uses Readex Pro, which is never printed.
