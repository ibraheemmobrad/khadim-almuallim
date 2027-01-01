# 2. Tool versions held back or overridden

Status: accepted

- TypeScript 6.0.3 instead of 7.x: typescript-eslint 8.79 supports `<6.1.0` only.
- eslint-plugin-jsx-a11y declares support up to ESLint 9. ESLint 9 is deprecated, so the project
  uses ESLint 10 and allows the peer range in `pnpm-workspace.yaml`.

Review both whenever the linters are upgraded.
