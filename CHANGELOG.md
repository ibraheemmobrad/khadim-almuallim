# Changelog

Format: [Keep a Changelog](https://keepachangelog.com). Versions follow semver.

## [Unreleased]

## [1.0.0]

### Added

- A user guide in Arabic.
- Tests for working offline with every kind of content, writing with the keyboard alone, full
  storage, doubled text size, and the size of the first scripts.

### Fixed

- Screens of a document were blank for a moment before they opened. The previous screen now stays
  until the next one is ready.
- With text of twice the size, Home, Settings and Design needed sideways scrolling.

## [0.12.0]

### Added

- Hadith, grammar analysis, timelines, solution steps, experiments, vocabulary, foreign texts and
  code.
- Chemical equations, with subscripts, charges, states, conditions and reversible reactions. The
  editor names letters that are not the symbol of an element.
- The check before printing finds a hadith without a source, missing steps, and lines without a
  second half.

### Fixed

- Root signs were mirrored in equations with Latin letters.
- An Arabic equation beside one with Latin letters was drawn from left to right.

## [0.11.0]

### Added

- Quran ayahs, chosen by surah and ayah numbers from the bundled text of the Tanzil Project.
- Equations written in words or signs, one on each line, drawn as in textbooks and read aloud in
  words. The editor shows how each one was understood.
- Poetry in verses of two halves.
- The check before printing finds unfinished equations and verses with one half.

### Fixed

- The first visit works offline at once, without opening the app again.

## [0.10.0]

### Added

- Books are written in chapters that can be added, named, moved and deleted. The app numbers them,
  and leaves titles such as a preface without a number.
- Books print with a cover in every design, a table of contents with page numbers, and each chapter
  on a new page. The answer key follows the chapters.
- The check before printing names the chapter of each finding, and chapters that are empty.

### Fixed

- The ornament of the islamic design made browsers shrink every page slightly.

## [0.9.0]

### Added

- Lesson plans: objectives, teaching aids, warm-up, procedures, assessment and homework on one
  screen, printed as a framed table in every design.
- The check before printing names the parts that are not written.

### Changed

- Database version 3 adds these parts to lesson plans. Older backups are still accepted.

## [0.8.0]

### Added

- Quick entry: write, paste or dictate many questions as one text. The app recognises their types,
  options, answers and marks, and shows what it understood before adding them.
- The text is saved as it is typed, and is part of backups until its questions are added.

### Changed

- Database version 2 adds the `drafts` table. Backups of version 1 are still accepted.

## [0.7.0]

### Added

- Questions: multiple choice, true or false, fill in the blank, matching, ordering and essay, with
  reading passages.
- Questions are numbered, their marks are added up, and the instructions are written automatically.
- A button that adds another question of the same type with the same marks and size.
- Matching and ordering questions are mixed on the student's paper.
- An answer key that prints separately.
- The check before printing reports unfinished questions, such as a missing correct answer.

## [0.6.0]

### Added

- Print any document or save it as PDF, in eight designs, each described in words.
- Text size, page margins and an optional letterhead for each document.
- A check before printing that reports empty items, headings without content, empty table cells and
  a missing school name, and opens the place to fix each one.
- Logo, default design, digits and calendar in the teacher details.

### Removed

- The sample paper, which the real export replaces.

## [0.5.0]

### Added

- Write documents with paragraphs, headings, lists, tables, images, highlighted boxes, answer spaces
  and page breaks.
- Everything written is saved automatically.
- Reorder items with buttons, and delete them after confirmation.
- Images are shrunk, lose hidden data such as their location, and always need a description.

## [0.4.0]

### Added

- Create lesson plans, exams, worksheets, books, summaries and free documents.
- Documents tab and recent work on the home screen.
- Edit a document's details, copy it, or delete it after confirmation.
- New documents start with the subject and grade of the latest one.

### Fixed

- Messages at the bottom of the screen no longer cover the last button.

## [0.3.0]

### Added

- On-device database for documents, sections, blocks, images and the teacher profile.
- Teacher details screen.
- Backup to one file, and restore by merging or replacing, with confirmation.
- Settings show the last backup, data protection and the space used.

## [0.2.0]

### Added

- Bottom tabs that keep the phone's back button predictable.
- Settings screen: light, dark or device appearance, offline readiness and version.
- Install card for Android, and written steps for iPhone.
- Updates can be postponed, and the app looks for new versions when the user returns to it.
- Recovery screen for unexpected errors.

## [0.1.0]

### Added

- Installable, offline-first app scaffold with an update prompt.
- Trial exam paper that checks PDF export on a real phone.
- Automatic deployment to GitHub Pages.
