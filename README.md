# Let's Learn C++ · C++ Pointer Visualizer

Step through short C++17 examples and see how each statement affects memory.
The app simulates execution and addresses in your browser. It never compiles
or runs C++ and requires no account, backend or API key.

## Try a prediction

Choose **Reassigning a Pointer**. Press **Next** four times. The highlighted
statement `p = &y;` redirects the arrow. Compare the address of `p` with the
address stored in it. Which value will change when you press **Next** again?

The write `*p = 25;` changes `y` alone. Use **Previous** to check the earlier
values or **Reset** to start over. Switching lessons starts at step zero.

## Screenshots

[![Desktop view of p pointing to y after reassignment](docs/screenshots/desktop.png)](docs/screenshots/desktop.png)

<details>
<summary>Mobile view of the same step</summary>

<img src="docs/screenshots/mobile.png" width="375" alt="Stacked memory cards show p storing the address of y, with an arrow along the right edge">

</details>

## Lessons

| Lesson | What to watch |
| --- | --- |
| 1. Variables and Memory | Assigning a new value leaves the address unchanged. |
| 2. Creating a Pointer | A pointer has its own address and stores the address of another object. |
| 3. Dereferencing a Pointer | An integer initialized from `*p` keeps its copy when the original changes. |
| 4. Modifying Through a Pointer | Writing to `*p` updates the target. |
| 5. Reassigning a Pointer | Redirecting `p` leaves both integers unchanged. |
| 6. Null Pointers | `nullptr` designates no object. Dereferencing it would cause undefined behavior. |

## Run locally

Use Node.js 24 with npm. See [package.json](package.json) for supported versions.

```sh
git clone https://github.com/ucimocpp-creator/cpp-pointer-visualizer.git
cd cpp-pointer-visualizer
npm ci
npm run dev
```

Open the local URL Vite prints. To inspect the production build, run
`npm run build` followed by `npm run preview`. No C++ toolchain is required.

## How it works

React and strict TypeScript render the interface. Vite builds the app.
The engine generates immutable snapshots from typed instructions. Navigation
selects a snapshot by index, so stepping backward restores all panels together.

```mermaid
flowchart TD
  Lessons[Typed lesson registry] -->|instructions| Engine[TypeScript simulation engine]
  Lessons -->|source lines| Code[Code viewer]
  Engine -->|immutable history| Hook[useSimulation]
  Controls[Lesson selector and controls] -->|selection and step| Hook
  Hook -->|active line| Code
  Hook -->|current snapshot| Memory[Memory cards]
  Hook --> Status[Progress and explanation]
  Memory -->|targets and measured bounds| SVG[Decorative SVG arrows]
```

See [architecture](docs/architecture.md), the [simulation API](docs/simulation.md)
and [adding a lesson](docs/adding-examples.md).

## Quality checks

| Command | Purpose |
| --- | --- |
| `npm test` | Run Vitest and React Testing Library once |
| `npm run test:watch` | Rerun affected tests during development |
| `npm run test:coverage` | Inspect V8 coverage for missing behaviors |
| `npm run lint` | Check ESLint and React Hooks rules |
| `bash checks/deployment-guard.sh` | Exercise publication decisions with mock GitHub responses |
| `npm run typecheck` | Check strict TypeScript |
| `npm run build` | Type-check and build into `dist/` |
| `npm audit` | Check the locked dependency tree against npm advisories |

For Playwright and axe-core validation, install Chromium once and run the suite.

```sh
npx playwright install --with-deps chromium
npm run test:browser
```

The [browser and accessibility guide](docs/browser-testing.md) covers system
Chromium, native zoom, failure reporting and manual screen-reader checks.

### Coverage scope

Vitest collects V8 coverage for runtime modules loaded by the test suite.
The current report covers `src/app/App.tsx`, the React components and SVG
layout helper under `src/components`, the lesson modules and registry in
`src/examples`, `src/hooks/useSimulation.ts`, the view counter under `src/analytics` and the simulation engine,
memory, operations and validation modules under `src/simulation`.

The percentages exclude the unimported entry point `src/main.tsx`, type-only
`src/simulation/types.ts`, tests and setup, browser scripts in `checks/`,
build configuration and other unimported files. CSS modules may appear with
zero statements. These numbers measure neither styling nor browser behavior.
Inspect `coverage/index.html` for the current file list. Run the browser
checks separately. See [local load timing](docs/browser-testing.md#local-load-timing)
for the five-run measurement procedure.

## AI-assisted development

This project uses OpenAI Codex for scoped implementation, review and testing.
Start with [AGENTS.md](AGENTS.md) and agree on acceptance criteria. Work on a
feature branch from current main. Ask Codex to reproduce defects with a test,
review the diff independently and report validation results and limitations.
Human reviewers verify C++ semantics, lesson wording and visual behavior.
Obtain explicit approval before committing, pushing or deploying.

## Limits and roadmap

The six predefined snippets use one scope, signed 32-bit simulated integers
and pointers to integers. Address spacing is illustrative. The simulator
does not model pointer copying, arithmetic, object lifetimes or arbitrary
source input. Dense SVG connections can overlap. Text descriptions remain
available when arrows cannot be drawn.

Further checks include physical devices, screen readers and browsers beyond
Chromium. Automated checks alone cannot establish WCAG conformance.

## Validation and publishing

Local development uses `/`. Production builds and Vite preview use
`/cpp-pointer-visualizer/`. Open the URL printed by Vite. The browser suite
checks the prefixed assets, reloads and the exact public file list.

GitHub Actions validates pull requests and pushes to main with Node.js 24.
Publishing requires a successful main push, explicit opt-in and the
GitHub Pages environment. Tamara Analytics is off by default. Open
**Analytics and privacy** below the lessons to opt in to counting
future loads in this browser. Do Not Track and Global Privacy Control take
precedence. See the [privacy notice](https://tamara-analytics.novelpilot256.chatgpt.site/privacy).

- [Repository settings, deployment and rollback](docs/deployment.md)
- [Analytics behavior and data limits](docs/analytics.md)
- [Changelog](CHANGELOG.md) and [proposed v1.0.0 notes](docs/release-v1.0.0.md)
