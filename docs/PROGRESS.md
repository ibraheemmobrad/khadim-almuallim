# Progress

## Status

All phases are done. Version 1.0.0 is live at https://ibraheemmobrad.github.io/khadim-almuallim/. The
owner confirmed that PDF export works on the teacher's phone. Next: the owner goes through the phone
part of `docs/release-checklist.md` with the teacher, and reports what to change.

## Phases (the owner reviews after each one)

- [x] Phase 0: scaffold, tooling, deployment, PDF trial
- [x] Phase 1: app shell: navigation, theme override, install prompt, update prompt, offline status
- [x] Phase 2: Dexie schema, repositories, backup export and import
- [x] Phase 3: features, one at a time
  1. Document list, details, copy and delete (done)
  2. Editor with general blocks (done)
  3. Print designs, the pre-export text check, and the profile's logo and paper defaults (done)
  4. Exams, worksheets and answer key (done)
  5. Quick entry: plain text to questions (done)
  6. Lesson plans (done)
  7. Books: cover, chapters, table of contents (done)
  8. Subject blocks: Quran ayahs, equations, poetry (done)
  9. Hadith, grammar analysis, timelines, solution steps, experiments, vocabulary, foreign text,
     code and chemical equations (done). Every block type of the schema now has an editor
- [x] Phase 4: hardening, USER_GUIDE.ar.md, release 1.0.0

## Approved decisions

- The teacher writes all content; the app has no AI generation.
- PDF goes through the system print window. Paper is A4. The answer key prints separately.
- Arabic-Indic digits, Hijri date shown with Gregorian; both can be changed in settings.
- Quran text is bundled so verses are picked, not typed. See ADR 6 for the source and its terms.
- No question bank in version 1; duplicating a document covers reuse.
- Record schemas live in `src/shared/lib/schema/`, so `shared/` never imports from `features/`.
- Lesson plans start with common fields: objectives, warm-up, aids, procedures, assessment,
  homework. The owner has not supplied an official form.

## Data model (schema version 3)

Every record has a UUID `id`, `createdAt` and `updatedAt`; `profiles` is one record with a fixed id.

- `documents`: kind, title, subjectKey, customSubject?, gradeLabel, designKey, details (by kind),
  pageSettings. Indexes: `id, kind, subjectKey, updatedAt`
- `sections`: documentId, title, position. Indexes: `id, documentId, [documentId+position]`
- `blocks`: documentId, sectionId, position, content (shape by content.type).
  Indexes: `id, documentId, [sectionId+position], updatedAt`
- `assets`: documentId?, blob, mimeType, width, height, altText. Indexes: `id, documentId`
- `drafts`: documentId, text. Indexes: `id, &documentId`
- `profiles`: teacherName, schoolName, authorityName, logoAssetId?, defaultDesignKey,
  numeralSystem, calendarSystem, lastBackupAt?

Deleting a document deletes its sections, blocks, assets and draft in one transaction, after confirmation.

## Design direction

Large rounded tonal surfaces, green primary with a warm saffron accent, bottom navigation, bottom
sheets, springy press feedback, short screen transitions, full support for reduced motion.

## Known issues and open checks

- The `v1.0.0` tag is not on GitHub yet: the cloud session could not push it. The owner creates it, as
  `docs/release-checklist.md` explains.
- Blocks of the general and question types are now user data: changing their shapes needs a schema version.
- Only books use more than one section (their chapters). Parts of an exam are headings.
- Page numbers in the table of contents matched the PDF in 72 random books in desktop Chromium. They
  are not checked on a real phone yet. Long tables
  with very tall headers can make them wrong: 1 of 24 books with subject blocks, in the largest print.
- Screen readers on a phone have not been tried with the Uthmani text or with equations.
- The space shown in Settings covers all of the owner's GitHub Pages sites, which share an origin.
- Losing the connection is not announced: nothing stops working, so it would only distract.
- Papers need a Chromium recent enough for page frames and page numbers (131 or later). Older ones
  print the same content without them.
- Initial JavaScript is about 120 KB gzipped. A test fails above 150 KB. Dexie and Zod load later,
  with the screens that need them.
- `pnpm audit` reports 5 low or moderate findings in `glob` and `minimatch`, which `workbox-build` uses
  while building. Nothing shipped to users is affected (`pnpm audit --prod` is clean). Update
  `vite-plugin-pwa` when it moves to fixed versions.
