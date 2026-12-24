# GitHub Pages operations

The intended project URL is
`https://ucimocpp-creator.github.io/cpp-pointer-visualizer/`.
This is a target address. A local preview does not establish that Pages is live.

## Approval and repository settings

The repository is public and individually owned. GitHub makes
[branch rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
and [environment branch restrictions](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)
available even on GitHub Free for public repositories. The API did not
disclose the owner's billing tier. Recheck eligibility if visibility changes.
The review found an unprotected main branch, no rulesets or environments,
and Pages off. These instructions do not apply settings.

1. Under **Settings → Secrets and variables → Actions → Variables**, confirm
   `PAGES_ENABLED` is absent or false. Check any applicable inherited variables.
   Leave publishing off through the first successful hosted PR and main runs.
2. Under **Settings → Actions → General**, allow official GitHub actions and
   local reusable workflows. Choose read-only default workflow permissions.
   Leave approval of pull requests by Actions disabled. Do not give fork
   workflows secrets or write tokens. Run the PR workflow before selecting
   the required status check so GitHub can list it.
3. Under **Settings → Rules → Rulesets → New ruleset → New branch ruleset**,
   name it `Protect main`, set enforcement to **Active**, leave bypass empty,
   and target **Include by pattern** → `main`. Enable **Restrict deletions**,
   **Block force pushes**, **Require a pull request before merging** and
   **Require status checks to pass**. Set required approvals to **0**.
   Leave code-owner review and approval of the latest push off. A solo author
   cannot approve their own PR. Review the diff and CI logs before merging.
   Add the PR check **validate** from GitHub Actions (workflow **CI**),
   require branches to be up to date, then create the ruleset. Do not require
   a push-only or deployment job. If another maintainer joins, consider one
   independent approval.
4. Before authorizing publication, open **Settings → Environments → New
   environment** and create or edit `github-pages`. Under **Deployment branches
   and tags**, select **Selected branches and tags**. Add only a **Branch**
   rule for `main`, no tags or wildcards. Disable administrator bypass where
   offered. Leave required reviewers and prevent-self-review off for solo use.
   Save the rules. No environment secrets are needed.
5. Only after explicit approval select **Settings → Pages → Build and
   deployment → Source → GitHub Actions**. Set the repository Actions variable
   `PAGES_ENABLED` to `true` only when automatic publishing is authorized.
   The next approved merge to main triggers validation and publication.
   Changing a variable alone does not start a run.

## What runs

[CI](../.github/workflows/ci.yml) handles pull requests and is called by the
[main workflow](../.github/workflows/pages.yml) on pushes to main. Validation
has read-only contents access, disables persisted checkout credentials and
caches npm downloads by lockfile. It runs `npm ci`, `npm audit --audit-level=low`,
lint, strict type checks, all tests with coverage, the production build and
Chromium with axe. Any failed command blocks publication. Review incomplete
axe findings in stderr. The validation job has a 20-minute timeout.

Only an opted-in main push packages the validated `dist/` as `github-pages`.
The [artifact check](../checks/pages.mjs) permits only index.html, one hashed
JavaScript module, one hashed stylesheet and branding/mark.svg. Inspect
changes to those files before approval. Client-side builds cannot hold secrets.
The 10-minute deployment job requires successful CI, uses the same run's
artifact and has contents read access for the main ref lookup plus Pages
and OIDC write permissions. It never checks out code, runs npm or consumes
artifacts from a pull request.

## Deployment ordering

The deployment job holds the shared `github-pages` concurrency slot. Immediately
before the Pages action, GitHub CLI reads the remote `heads/main` ref and
compares its SHA with the validated push SHA. A mismatch logs a stale notice
and skips publication. API errors, missing or malformed hashes fail the job.
Only an explicit positive output permits publication. Run
`bash checks/deployment-guard.sh` from the repository root to exercise the
inline guard with mock responses. A green stale job does not imply publication.

Running deployments are never automatically interrupted. GitHub can replace
the single pending deployment with a later arrival, and CI may finish out of
order. If a stale run displaces the newest pending job, verify the deployed
SHA and rerun all jobs for the current main push after approval. Never rely
on queue order. Checking the ref and requesting publication are separate
operations. Main can advance after the check, leaving the previous revision
live until the next successful deployment. Verify the final SHA in Pages
deployment history after concurrent pushes.

## Verify and recover

- Before approval follow the [local checks](browser-testing.md). After an
  authorized deployment check the environment URL, the expected commit,
  asset responses, all six lessons, keyboard navigation, SVG arrows and reloads
  on both mobile and desktop. Check the browser console for failed requests.
- To pause publication set `PAGES_ENABLED` to `false` and cancel pending runs.
  This leaves the current site online. Unpublishing needs separate approval.
- For rollback identify the last good deployed SHA in Actions. Revert the
  offending changes on a new branch, review the diff and submit a PR. Run
  normal checks. Reauthorize publishing before merging the approved revert
  so the main workflow validates and publishes the corrected build. Verify the
  site again. Never bypass failed checks or force-push main.

## Maintenance

Review dependency advisories, lockfile updates, Node support and action pins
regularly. Check upstream release notes and verify full commit SHAs before
updating actions. Run `actionlint .github/workflows/*.yml` and local validation
after changes. Review the artifact allowlist for intentional changes to
bundling. Keep Vite's production base and the browser expectation in sync if
the repository path changes. Recheck manual accessibility before releases.
