# 6. The text of the Quran

## Status

Accepted

## Context

The teacher picks ayahs instead of typing them, offline. One wrong mark is unacceptable, so the text
must come from a trusted source and never pass through code that could change it.

## Decision

- `src/features/quran/quran-uthmani.xml` is the Uthmani text 1.1 of the Tanzil Project, byte for
  byte, with its copyright notice. Its terms allow copies in any app if the text is unchanged, the
  source is named and a link to tanzil.net is given. Settings show both.
- A unit test compares the file's SHA-256 with the published file. Before it was added, all 6236
  ayahs were compared with api.quran.com and were identical.
- Blocks store only the surah and the ayah numbers. The text is read from the file when shown.
- The file loads on first use as its own chunk (about 295 KB gzipped) and is precached.

## Consequences

- Never format, normalize or edit the file. To update it, replace the whole file with a newer
  release, compare it again with a second source, and change the hash in the test.
- The basmala is an attribute in the file, so it is shown above the first ayah, not inside it.
