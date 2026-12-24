# Project foundation

Use Node.js 24 and npm. Run `npm ci` and `npm run dev` from the repository root.
Use `npm run preview` to inspect the output of `npm run build`.

The lesson registry lives in `src/examples`. The `useSimulation` hook stores
only the selected lesson and step index. It memoizes the engine's immutable
history per selection and resets the index when switching lessons.
Components read the same snapshot so Previous restores the code highlight,
explanation, and memory together. Cards use the engine's `resolveTarget`
to distinguish a pointer's own address from the address it stores.
Keep future anonymous aggregate analytics outside the engine and disabled by default.

Vitest defaults to Node to keep simulation tests independent of browser APIs.
Use the jsdom environment directive for React tests. Run `npm test` once,
`npm run test:watch` during development, or `npm run test:coverage` to inspect gaps.
Assess behavior without a coverage threshold.

Planned GitHub Actions checks on pushes and pull requests are `npm ci`,
`npm run lint`, `npm test`, and `npm run build`. The build includes
`npm run typecheck` because Vite transpiles TypeScript without checking types.
Keep deployment separate.

The toolbar precedes the variable-height lesson panels so new cards cannot
move it. It sticks near the top except on short screens where space is
limited. When a navigation action disables its own button, focus moves to
the available direction after React updates the disabled states. A single
polite status region groups progress, changed variables and the explanation.
