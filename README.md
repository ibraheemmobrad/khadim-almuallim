# خادم المعلم (Khadim Al-Muallim)

An installable, offline-first web app that lets a blind teacher produce well-designed lesson plans,
books and exam papers, and save them as PDF. All data stays on the device.

Live: https://ibraheemmobrad.github.io/khadim-almuallim/

The guide for teachers, in Arabic: [USER_GUIDE.ar.md](USER_GUIDE.ar.md).

## Development

Requires Node 22.22+ and pnpm 10.

```sh
pnpm install
pnpm dev          # development server (the service worker only runs in a build)
pnpm build && pnpm preview
pnpm exec playwright install chromium   # once, before the first e2e run
pnpm test:e2e     # needs a fresh build
```

See [CLAUDE.md](CLAUDE.md) for architecture and conventions, and
[docs/PROGRESS.md](docs/PROGRESS.md) for the current status.

## First deployment

1. Create a **public** GitHub repository named `khadim-almuallim`, without a README or license.
2. Open the repository's Settings, then Pages.
3. Under "Build and deployment", set Source to "GitHub Actions".
4. Push the `main` branch.
5. Open the Actions tab and wait for the "Deploy" run to finish.
6. Open the live link above.

If step 3 was done after the push, open Actions, choose "Deploy", then "Run workflow".

## Releases

Follow [docs/release-checklist.md](docs/release-checklist.md).

## Fonts and texts

Readex Pro and Amiri are bundled under the SIL Open Font License. The license texts are in
`src/assets/fonts/`.

The Quran text is from the [Tanzil Project](https://tanzil.net), copied verbatim under its terms, which
forbid changing it. See [ADR 6](docs/decisions/0006-quran-text.md).
