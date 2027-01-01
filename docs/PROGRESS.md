# Progress

## Status

Phase 0 is live at https://ibraheemmobrad.github.io/khadim-almuallim/. A Chromium check of the live
site passed: installable, and both screens work offline. Next: the owner tests install, offline use
and PDF export on the teacher's Android phone with TalkBack, then approves Phase 1.

## Phases (the owner reviews after each one)

- [ ] Phase 0: scaffold, tooling, deployment, PDF trial
- [ ] Phase 1: app shell: navigation, theme override, install prompt, update prompt, offline status
- [ ] Phase 2: Dexie schema, repositories, backup export and import
- [ ] Phase 3: features, one at a time
  1. Teacher profile and document list
  2. Editor with general blocks
  3. Print designs and the pre-export text check
  4. Exams, worksheets and answer key
  5. Quick entry: plain text to questions
  6. Lesson plans
  7. Books: cover, chapters, table of contents
  8. Subject-specific blocks
- [ ] Phase 4: hardening, USER_GUIDE.ar.md, release 1.0.0

## Approved decisions

- The teacher writes all content; the app has no AI generation.
- PDF goes through the system print window. Paper is A4. The answer key prints separately.
- Arabic-Indic digits, Hijri date shown with Gregorian; both can be changed in settings.
- Quran text is bundled so verses are picked, not typed. Check the source's terms of use first.
- No question bank in version 1; duplicating a document covers reuse.
- Record schemas live in `src/shared/lib/schema/`, so `shared/` never imports from `features/`.
- Lesson plans start with common fields: objectives, warm-up, aids, procedures, assessment,
  homework. The owner has not supplied an official form.

## Data model (approved, for Phase 2)

Every record has a UUID `id`, `createdAt` and `updatedAt`; `profiles` is one record with a fixed id.

- `documents`: kind, title, subjectKey, customSubject?, gradeLabel, designKey, details (by kind),
  pageSettings. Indexes: `id, kind, subjectKey, updatedAt`
- `sections`: documentId, title, position. Indexes: `id, documentId, [documentId+position]`
- `blocks`: documentId, sectionId, position, type, content (by type).
  Indexes: `id, documentId, [sectionId+position], updatedAt`
- `assets`: documentId?, blob, mimeType, width, height, altText. Indexes: `id, documentId`
- `profiles`: teacherName, schoolName, authorityName, logoAssetId?, defaultDesignKey,
  numeralSystem, calendarSystem, lastBackupAt?

Deleting a document deletes its sections, blocks and assets in one transaction, after confirmation.

## Design direction

Large rounded tonal surfaces, green primary with a warm saffron accent, bottom navigation, bottom
sheets, springy press feedback, short screen transitions, full support for reduced motion.

## Known issues and open checks

- Printing from the installed app, and using the print window with TalkBack, are untested on a phone.
- `print-trial` is temporary. Remove it when the real export feature lands in Phase 3.
- Initial JavaScript is about 104 KB gzipped of the 150 KB budget, before Dexie and Zod.
