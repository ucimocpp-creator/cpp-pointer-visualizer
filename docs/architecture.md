# Project foundation

Use Node.js 24 and npm. Run `npm ci` and `npm run dev` from the repository root.
Use `npm run preview` to inspect the output of `npm run build`.

The current page is a placeholder. Keep future lesson data in `src/examples`,
deterministic snapshot generation in `src/simulation`, and React navigation
in `src/hooks`. Components render snapshots so stepping backward can restore
a complete state without reversing operations. Keep any future anonymous
aggregate analytics outside the engine and disabled by default.

Vitest defaults to Node to keep simulation tests independent of browser APIs.
Use the jsdom environment directive for React tests. Run `npm test` once,
`npm run test:watch` during development, or `npm run test:coverage` to inspect gaps.
Assess behavior without a coverage threshold.

Planned GitHub Actions checks on pushes and pull requests are `npm ci`,
`npm run lint`, `npm test`, and `npm run build`. The build includes
`npm run typecheck` because Vite transpiles TypeScript without checking types.
Keep deployment separate.
