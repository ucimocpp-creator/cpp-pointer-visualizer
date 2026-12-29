# Chromium regression checks

Use a supported Node.js version from package.json. From the repository root, run

```sh
npm ci
npx playwright install --with-deps chromium
npm run test:browser
```

If Chromium is already installed, skip the browser download and run
`CHROMIUM_PATH=/usr/bin/chromium npm run test:browser` on Linux.
The command builds the app and serves it on loopback for the duration of the checks.
Playwright drives Chromium and axe-core evaluates the rendered page. Both are
development dependencies. No external application service or account is needed.

The runner exits nonzero on a failed assertion, axe violation or browser error.
Keep stderr in CI logs. Lines starting with `MANUAL REVIEW` contain incomplete
axe results by lesson, step, rule and selector. These require human judgment and
do not fail the run. Axe runs WCAG A/AA tagged rules at 320 × 568 across all 26
states. Review contrast on the patterned memory background and decorative glyphs,
and verify that definition labels do not duplicate terms or hide memory values.

## What the checks exercise

- `checks/fixtures.mjs` specifies expected arrow targets independently of React.
  Seven viewport sizes × 26 forward states give 182 baseline checks. Backward,
  reset and live resize checks are additional. Update fixtures when changing lessons.
- Viewport resizing changes available space. Native 200% and 400% zoom use
  Chromium's default zoom preference in temporary profiles with a 1280 × 960
  window. Width and device pixel ratio must match the zoom before checks run.
  The runner converts resize widths from CSS pixels to window pixels at each zoom.
- All lessons run with WCAG text spacing at normal and both enlarged zoom levels.
  Forced colors are emulated on desktop and mobile. Checks use computed styles,
  SVG endpoint geometry and sampled path points. They cannot assess every theme.
- Held Enter and Space exercise both boundaries. Repeated keydowns are canceled
  inside the controls so a focus change cannot reverse direction. Native initial
  activation and fresh presses remain available without timers. Focus and hit
  testing after scrolling cover sticky and short-screen static controls.
  The 44 CSS pixel minimum is a project target for buttons and the selector.

## Manual checks still needed

With NVDA and Firefox, VoiceOver and Safari, and TalkBack on Android, switch
lessons, step in both directions, finish and reset. Check for lost or duplicate
speech from the selector, progress indicator and atomic status region. Verify
own and stored addresses, targets and nullptr are readable without SVG.
Check long option labels, text spacing, high-contrast themes, keyboard focus
and touch scrolling in portrait and landscape on physical devices.
Automated checks alone cannot establish WCAG conformance.

Before running the checks, compare the lesson IDs and order in the selector
with the fixture entries when changing the curriculum. The runner checks
this match and compares each lesson's progress maximum with its fixture.
For forced colors, inspect the active line triangle and arrowhead visually
as well. Computed styles and sampled path positions cannot prove visibility
against every background.

## Local load timing

After installing dependencies and Chromium as above, stop other test runs
and run these commands from the repository root.

```sh
npm run build
node checks/load-time.mjs
```

For the Milestone 7 environment, use
`CHROMIUM_PATH=/usr/bin/chromium node checks/load-time.mjs` after building.
The reference machine is a Debian 13 cloud workspace running Node 24.22.3
and system Chromium 156.0.8078.79. The script prints the actual versions,
five samples in milliseconds and their median.

One headless Chromium process loads the production build from Vite preview
on loopback five times sequentially at 1280 × 720 with default zoom and
no artificial CPU or network throttling. Each navigation starts in a fresh
browser context. All five runs count, including the first. The browser
process and OS caches may warm across runs.

The metric is Navigation Timing's `loadEventEnd`, measured from navigation
start through completion of the window load event. Waiting for the lesson
selector verifies rendering but adds nothing to the recorded timing.
Browser startup, build time and server startup are outside the measurement.
Machine load and browser versions affect results. This local check cannot
predict hosted performance, user interaction latency or Core Web Vitals.

## Production path and file checks

Vite preview supplies the production URL to both browser scripts. For local
development the Vite server still uses `/`. The production suite explicitly
requires `/cpp-pointer-visualizer/`. It verifies same-origin module, stylesheet,
favicon and header image URLs, status codes and content types. Both images
share the same SVG. The exact file list in `dist/` must match the entry page
and those assets. Extra files and symlinks fail validation.

Each lesson runs at the project path. A separate reload check advances each
lesson once and verifies a fresh start at lesson one, step zero, with a
loaded logo. Progress lives only in memory. CI calls `node checks/browser.mjs`
after building once. Local `npm run test:browser` includes the build.

## Hosted CI verification pending

The first successful GitHub-hosted workflow run is still pending. Local system
Chromium results do not establish managed browser compatibility. Reproduce the
CI browser steps on a clean Ubuntu 24.04 runner with Node 24 and npm.

```sh
unset CHROMIUM_PATH
npm ci
npm run build
./node_modules/.bin/playwright install --with-deps --no-shell chromium
node checks/browser.mjs
```

The lockfile pins Playwright and its managed Chromium revision. The explicit
`chromium` channel uses the full browser in headless mode. The separate headless
shell is unnecessary. The job caches npm downloads only. Check the logged
browser version and verify all three profiles start with the expected CSS
width, height and device pixel ratio (1280×960 at 1, 640×480 at 2 and
320×240 at 4). Native zoom depends on Chromium's profile preference format.
If the browser changes that format, investigate before publishing. Never
substitute a resized viewport or suppress a failed zoom assertion.

## Analytics isolation

The Chromium suite also opens two tabs in the disposable test profile.
`checks/analytics.mjs` intercepts the production URL and serves local build
files. It mocks the collector with HTTP 503 and aborts every other request.
Service workers are blocked. Only after routing is installed does the test
simulate a non-automated browser. It checks default-off behavior, cross-tab
preference changes, reloads, and the absence of duplicate requests during
lesson changes and rerenders. No live collector is required.

With opt-in saved, two additional isolated tabs simulate Do Not Track and
Global Privacy Control separately. Each must display the privacy override
without losing the saved choice or attempting a new view. Component tests
also verify that clearing storage resets consent across rerenders.
