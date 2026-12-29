# Application architecture

Use Node.js 24 and npm. Run `npm ci` and `npm run dev` from the repository root.
Use `npm run preview` to inspect the output of `npm run build`.

The lesson registry lives in `src/examples`. The `useSimulation` hook stores
only the selected lesson and step index. It memoizes the engine's immutable
history per selection and resets the index when switching lessons.
Components read the same snapshot so Previous restores the code highlight,
explanation, and memory together. Cards use the engine's `resolveTarget`
to distinguish a pointer's own address from the address it stores.
The entry module invokes the optional [view counter](analytics.md) outside
React so component renders cannot duplicate events. The preference control
uses the same privacy checks. No simulation data reaches the counter.

Vitest defaults to Node to keep simulation tests independent of browser APIs.
Use the jsdom environment directive for React tests. Run `npm test` once,
`npm run test:watch` during development, or `npm run test:coverage` to inspect gaps.
Assess behavior without a coverage threshold.

GitHub Actions runs the same [validation workflow](../.github/workflows/ci.yml)
for pull requests and main pushes. Vitest runs once with coverage. The build
includes strict type checking because Vite only transpiles TypeScript.
Chromium checks the existing build so the Pages job can publish those exact
files without rebuilding. Only the separate deployment job receives Pages
and OIDC write permissions. See the [deployment guide](deployment.md).

The toolbar precedes the variable-height lesson panels so new cards cannot
move it. It sticks near the top except on short or very narrow screens where space is
limited. When a navigation action disables its own button, focus moves to
the available direction after React updates the disabled states. A single
polite status region groups progress, changed variables and the explanation.

## SVG memory connections

MemoryVisualizer resolves each pointer once per render. The card and its
decorative arrow use the same resolved object. Null pointers keep their
textual description and have no connection. ResizeObserver measures the
board and cards in a common coordinate system. The observer follows ordered
cell IDs so a new target can reuse the same measurements. Changing the DOM
membership reconnects it. With no ResizeObserver the cards retain their
textual relationships and omit arrows.

Routing supports one aligned row or column. At a panel width of 36rem
or more, up to three cards share a row. Larger sets stay in a column.
The same geometry applies below a row and to the right of a column by
swapping axes. Shorter connections take inner lanes. For a shared target,
the nearest source on each side takes the nearest port on that side,
nesting the longer routes around it. Interleaved connections to different
targets can cross in a single gutter. The gutter is capped at 52px so
dense sets may have closely spaced or overlapping strokes and arrowheads.
Mixed grids and arbitrary graph layouts are outside this design.

## Validation boundaries

The [browser checks](browser-testing.md) exercise the production build.
Playwright and axe-core run only during development and validation. The
engine and lesson tests use independent expected memory states. The browser
fixtures repeat only the expected arrow targets to detect rendering errors
even when the card text and SVG agree with each other.
