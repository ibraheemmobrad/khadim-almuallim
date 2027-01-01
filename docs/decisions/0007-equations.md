# 7. Equations

## Status

Accepted

## Context

A blind teacher dictates or types equations. LaTeX is hard to learn by ear, equation editors need
sight, and a library such as KaTeX needs its own fonts and does not draw Arabic notation. MathML
needs a mathematics font, which Android does not have.

## Decision

`src/features/math/` reads Arabic words and signs into a tree and draws it with HTML boxes and CSS.
Each line is one image for screen readers, named in words that say where long parts end.

- Order, from the tightest: powers and roots, factors beside each other, "على", other operators.
  "الكل على" divides everything since the last relation.
- Nothing is dropped: unknown words are printed as they are, and a missing part is a dashed box that
  the check before printing reports.
- Latin letters make a line read from left to right with Western digits.

- Chemical equations have their own reader, because letters and numbers mean something else there.
  Formulas need element symbols; letters that are none are printed as written and reported.

## Consequences

- New words are added to the list in `math-tokens.ts`, longer phrases first.
- Matrices, sums and integrals are not supported.
