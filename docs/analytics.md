# Tamara Analytics

The optional view counter is independent of React and the simulation engine.
Analytics is off by default. Open **Analytics and privacy** below the lessons
and check **Allow analytics on future loads in this browser** to opt in.
The first visit is never counted retroactively. Uncheck to withdraw permission
for future loads. A change cannot recall a request already sent.

## When a request is allowed

The page entry module calls `recordView` once per document, outside React
Strict Mode. Reloads count again. Lesson selection, navigation, preference
changes and history restoration within the same document do not send events.
Only a production build on the HTTPS GitHub Pages project URL (including
its explicit index.html) qualifies. Development, local previews, WebDriver
sessions and test builds are excluded.

The app records its initialization decision in memory before starting a
request. A repeated call, even while the first request is pending or after a
failure, does not send another event.

Do Not Track and Global Privacy Control override a saved opt-in on each
load. The checkbox represents the stored preference. A separate message
explains when browser signals prevent collection. Turning off those signals
allows an existing opt-in to apply again on a future load.

The local storage key `cpp-pointer-visualizer:analytics-opt-in` stores only
`yes` or `no`. Only an exact `yes` permits collection. Missing, legacy,
unrecognized and unreadable preferences default to off. Storage events
synchronize open tabs sharing this origin and browser storage partition.
Clearing site data resets the choice. A failed write shows an error and
leaves the previous preference in effect. No visitor identifier is created.

## Data and limits

An eligible load attempts one JSON POST to
`https://tamara-analytics.novelpilot256.chatgpt.site/collect`. Example body

```json
{"site":"cpp","event":"view","source":"direct","device":"mobile"}
```

- Referral classification uses hostname boundaries for instagram, linkedin,
  facebook, tiktok, google and chatgpt. Missing referrers become direct.
  Unrecognized hosts (including unsupported regional Google domains) and
  malformed URLs become other. Referrer suppression can obscure attribution.
- Device classification uses browser hints from the user agent and touch
  support locally. Mobile, tablet and desktop are estimates. Unrecognized
  devices become unknown.
- No full URLs, user agent strings, IDs, code or student data are added to
  the body. The request omits credentials and the Referer header and refuses
  redirects. As with other HTTPS requests, the server can see network metadata
  including IP address, Origin and browser-generated headers. No remote SDK
  is loaded. Counts measure loads rather than unique people or lesson completion.

The app does not await delivery before rendering. Blocked requests, offline
errors and HTTP failures do not retry or affect lessons.

## Verification limits

Tests use mocks. They do not establish live collector connectivity, dashboard
ingestion, infrastructure-level IP processing, retention or legal compliance.
The privacy page and CORS preflight were blocked by the development network
proxy. This does not establish a failure at the service.

## Before publishing

Verify the [privacy notice](https://tamara-analytics.novelpilot256.chatgpt.site/privacy),
retention, server logging and any consent requirements for learners. Confirm
the collector allows the GitHub Pages origin `https://ucimocpp-creator.github.io`
for CORS preflight and POST with Content-Type application/json. A blocked
preflight prevents delivery. Test with mocked fetch in `npm test` and use the
local preview for browser checks. Never send test events to the live dashboard.
