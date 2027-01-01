# Khadim Al-Muallim

Offline-first Arabic PWA for a blind teacher to create lesson plans, books and exams and export
them as PDF. The main user works on **Android with TalkBack**. The app must also look attractive to
sighted people and behave like a native mobile app.

## Commands

- `pnpm dev`, `pnpm build`, `pnpm preview`
- `pnpm lint` (ESLint + Prettier check), `pnpm format`, `pnpm typecheck`, `pnpm test`
- `pnpm test:e2e` runs against `dist/`, so build first. Set `PLAYWRIGHT_CHROMIUM_PATH` to use an
  already installed Chromium. Vite allows one preview server per project at a time.
- `pnpm icons` regenerates `public/icons/` from `public/favicon.svg`.

## Architecture

- `app.config.ts`: base path, shared by Vite and Playwright. It must match the repository name.
- `src/app/`: hash router, layout, focus handling. Screens other than home are lazy-loaded.
- `src/features/<feature>/`: exposes only its `index.ts` (enforced by ESLint).
- `src/shared/`: `ui/`, `lib/`, `pwa/`. Never imports from `features/` or `app/` (enforced).
- `src/locales/`: `ar.json` is the source of message keys; `en.json` must have the same keys.
- Navigation: tab screens live under `TabsLayout`; screens with `backTo` open above the tabs. Links
  to a parent use `useReturnTo()`, so Android's back button never repeats screens.
- Every route under `documents/:documentId` needs a loader from `documents/screen-loaders.ts`, so a
  screen never opens blank. `useLiveQuery` then follows later changes.
- `PwaProvider` owns service worker state; read it with `usePwaStatus()`. `install-prompt.ts` listens
  at module load because Chrome may fire the install event before React renders.
- Records: Zod schemas in `shared/lib/schema/` define every type. Import `z` from there, never from
  `zod`: it turns off code generation that the CSP forbids.
- Only repositories and `backup.ts` use Dexie. Each write is parsed first, and any change inside a
  document updates the document's `updatedAt`, which merging relies on.
- Show failures with `storageErrorMessageKey()` and `StatusMessage`.
- `shared/catalog/` holds document kinds with their icons and colours. It imports schema **types**
  only, so the home screen renders without Dexie and Zod.
- Forms: `document-form.ts` checks `FormData` with Zod and returns messages by field name. Focus moves
  to the first invalid field. Typed numbers go through `wholeNumberParse()`.
- `toastShow()` confirms an action that leaves the screen; `StatusMessage` is for the same screen.
- After delete or save, leave with `useCloseScreen()`, which keeps the back history clean.
- The editor lives in `features/documents/components/blocks/`. `block-catalog.ts` lists the block types
  that have an editor: add a type there, its fields in `BlockFields.tsx`, and its name in the locales.
- Editors save through `useAutosave()`: after a pause, on leaving a field, and on leaving the app.
  Successful saves are shown but not announced, so they never interrupt dictation.
- `last-opened-block.ts` returns focus to the edited block's row when its screen closes.
- `features/paper/` prints documents. `Paper.tsx` is both the preview and the printed page. Designs are
  CSS variables and a few rules under `[data-design]` in `paper.css`; names and descriptions are in the
  locales. `paper-page.ts` builds the `@page` rule (margins, frame, page numbers) and applies it as a
  constructed stylesheet, because `@page` reads no variables and the CSP forbids inline styles.
- `paper-blocks.ts` decides what reaches the paper and `paper-check.ts` reports what a sighted person
  would notice. Update both, and `PaperBlockView.tsx`, for each new block type.
- Questions: `documents/question.ts` knows the question types, `question-parts.ts` turns one into what
  both the paper and the answer key print. The mixed order comes from the block id (`shuffle.ts`), so
  the two always agree: never replace it with a random order.
- Quick entry: `question-lines.ts` says what a single line is, `question-parser.ts` joins lines into
  questions. Both are pure. Text that is not understood must stay visible in the review, never
  vanish. Add an example to `question-parser.test.ts` for every new form.
- Books: a section is a chapter. `documents/chapter.ts` numbers chapters, `paper-book.ts` decides which
  ones print and builds the table of contents. Add content to a chapter through `addPath()`.
- `page-numbers.ts` counts pages by laying the paper out in columns (ADR 5). It relies on the page
  sizes in `paper-page.ts`. Nothing on paper may stick out of the page: browsers then shrink it all.
- A question whose text starts with a Latin letter is laid out from left to right.
- After changing paper styles, export PDFs of all designs and look at every page. The sample in
  `tests/e2e/sample-backup.ts` has every block type.
- Theme: `shared/lib/theme.ts` sets `data-theme` on `<html>`; colour tokens use `light-dark()`.
- No backend and no runtime network calls. The CSP is added at build time in `vite.config.ts`.

Subject blocks:

- `features/quran/`: the bundled text and its fields. Never format or edit `quran-uthmani.xml`
  (ADR 6).
- `features/math/`: `math-tokens.ts` → `math-parser.ts` → `MathExpression.tsx` and `math-speech.ts`
  (ADR 7).
- `features/math/` also has `chemistry-parser.ts` → `ChemistryExpression.tsx` and
  `chemistry-speech.ts`. `equation.ts` chooses between both notations.
- `features/documents/poetry.ts`: lines to verses and back. `pairs.ts`: lines with a colon to pairs,
  for vocabulary, grammar analysis and timelines.
- Styles inside a line use the line's own `dir`, not `[dir='rtl'] &`: the page is always RTL.

## Conventions

- Every user-facing string goes through `t()`. Numbers go through `formatNumber()`.
- Logical CSS only. Colours come from the tokens in `src/styles.css`; never raw colours in screens.
- Build screens with `Screen` (or `ScreenTitle`, which moves focus to the title) from `shared/ui`. Each screen has one `<h1 tabIndex={-1}>` (focused on navigation) and sets its own `<title>`.
- Text must stay usable at twice its size without sideways scrolling: cap wide paddings with `min()`.
- Touch targets are at least 44px. Nothing depends on sight, drag and drop, or gestures.
- Papers keep their own colours and ignore dark mode.
- Exact dependency versions. Ask the owner before adding any dependency.
- Conventional Commits. TypeScript stays on 6.0.x until typescript-eslint supports 7.

## Data schema versions

Database `khadim-almuallim` in `src/shared/lib/db.ts`. All of the owner's GitHub Pages sites share one
origin, so names of databases and storage keys must stay specific.

- Version 1 (app 0.3.0): `documents`, `sections`, `blocks`, `assets`, `profiles`.
- Version 2 (app 0.8.0): adds `drafts`, the text of quick entry, at most one per document.
- Version 3 (app 0.9.0): lesson plans gain `objectives`, `aids`, `warmUp`, `procedures`, `assessment`
  and `homework` in `details`.

To change the schema: add `db.version(n)` with `upgrade()`, raise `SCHEMA_VERSION`, add the matching
entry to `BACKUP_MIGRATIONS` in `backup.ts`, test both against data of the previous version, and
list the version here. New block types or changed record shapes count as schema changes.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`: lint, types, unit tests, build, e2e, then
deploy to GitHub Pages. Never commit `dist/`.

## Project documents

- `docs/PROGRESS.md`: status and the approved plan. Read it first in a new session.
- `docs/release-checklist.md`: how to release, and what to check on real phones.
- `USER_GUIDE.ar.md`: for teachers. Keep its button names equal to `ar.json`.
- `docs/decisions/`: architecture decision records.
