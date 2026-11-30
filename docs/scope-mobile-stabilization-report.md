# ZipScope mobile stabilization engineering report

Date: November 29, 2026. This report covers the separately deployed ZipScope application in `zerodeadair/zipscope`. The Scope ecosystem release report in `zerodeadair/golfscope` records the combined application count, final browser run, preview validation, production deployment identifiers and release commits.

## Baseline and recovery

- One deployed application discovered, with remembered **Classic** and **Modern** presentation modes. Both render the same source models and features at `/`; neither requires application sign-in.
- Previous major interface/provenance update: `6efef116f9f39a7c98b66a82ee4ad503d81cf371` — “Add remembered ZipScope views and quiet data provenance.” The preceding phone-layout correction is `18547f1`.
- Recovery tag: `pre-mobile-stabilization-2026-11-29`. Backup branch: `backup/pre-mobile-stabilization-2026-11-29`. Development branch: `codex/scope-mobile-stabilization-2026-11-29`. Existing history and source data were retained.
- Production application: <https://zipscope-blond.vercel.app/>. The final release must be verified against its Git-triggered Vercel deployment and intended commit before being described as live.
- Roll back application code with a reviewed revert to the recovery source, then push through the existing Git deployment integration and verify the new deployment. If an urgent traffic rollback is used, verify subsequent Git production assignment because Vercel rollback can change automatic alias assignment.

## Discovery and feature parity

All deployed functionality is composed by `src/App.tsx`. Modern changes ordering and density, while Classic retains the full dashboard. The mobile **Features** action opens the section directory, exposing the same sections as the desktop sidebar. The Scope navigation returns to All Apps and the other applications.

| Feature family | Available entry points and behavior | Data and capability limits |
|---|---|---|
| ZIP analysis and refresh | Search, numeric postal-code input, Analyze ZIP, mobile Refresh | U.S. five-digit ZIP validation; a ZIP without a Census ZCTA can return no demographic profile |
| View and appearance preferences | Remembered Modern/Classic switch and day/night control | Preferences are optional browser storage; denied or malformed storage must not prevent use |
| Weather | Search header weather tile and four-day outlook | Open-Meteo when available; fallback values and missing forecast fields are explicitly illustrative |
| Data layers and stream context | Descriptive toolbar disclosures | These explain active sources; the labels are not functional provider-switch controls |
| Sourced demographics | Priority cards, selected-card insight, detailed demographic charts | ACS estimates and ZCTA caveat; missing fields remain unavailable |
| Additional analytics | Expand additional analytics, search, category filters, compact cards | Includes calculated planning signals and modeled preview measures; values must be read with their provenance and assumptions |
| Pinned tiles | Independent Pin/Unpin buttons, Pin recommended, Pin top, Clear pins, Pinned report | Browser-local selection; source values are not modified |
| Source inspection | Sources navigation, demographic Source links disclosure, error-source stack | Friendly place labels are separate from Census statistics; source links remain external references |
| Home-value intelligence | Homes section; ACS anchor, ownership metrics and charts | Tax estimates, ownership breakdowns, investment scores, surrounding ZIP values and appreciation series include synthetic scenarios |
| Public parcel records | Separate verified-records table, source links, record expansion | County coverage and upstream availability are limited; no synthetic row is substituted for a failed official lookup |
| Comparable-property scenarios | Paged rows, expandable synthetic transfer histories | Addresses, owners, values, taxes and histories are planning examples, identified separately from public records |
| Advanced and premium market signals | Market tiles and premium signal panels | Calculated from source fields and planning defaults; not official Census measures or forecasts |
| Similar Areas Beta | Main Similar section and sidebar finder | Static illustrative candidate reference bands, with no live peer-profile validation. Direct comparison remains unavailable and is identified as unconnected |
| Smart insight carousel | Named pagination controls and insight-reading destination | Formula-based interpretation of current profile, without a remote AI analysis service |
| Local Pulse Matrix beta | Now/2030/2040 horizon controls | Fixed scenario multipliers and defaults, explicitly not official projections |
| AI-style tools | Summary, risk/opportunity scanner, comparison selector, smart questions, source transparency, anomaly radar, action queue, confidence stack, strategic questions, executive brief toggle | Deterministic local rules and illustrative comparison peers. No connected generative-model API or live change detection. Recent-change question explains the missing integration |
| Sidebar insight widgets | Expand/collapse summaries, scenarios, finder, radars, recommendations, sports, exports, questions, quality | Scenario and source-coverage indices are descriptive calculations, not statistical confidence |
| Sports filters | League, market, upcoming date window and team | Event and odds adapters return labeled demonstration fixtures, even when provider-key presence is detected; real provider mappings are not implemented |
| Sports and odds empty states | Explicit notices beside the event surface and comparison table | Original fixture dates are preserved. Historical examples are not shifted to appear current |
| Report tools | Print/PDF, full dashboard PNG, image preview/download/close, infographic Classic Sheet | Browser print/canvas/font and image-memory limits apply, especially on phones; a generated artifact is required before reporting export success |
| Summary copy | Sidebar and export-widget copy actions | Clipboard success is announced only after the browser operation resolves; failure has visible fallback guidance |
| Responsible use | Directory destination and informational notices | No payments, real betting execution, production account management or privileged write workflow |

Dormant source was also inspected: `HeadlineWall.tsx` remains recoverable but is not imported into the deployed `App.tsx` composition. It is not an undiscovered working route. The `backend/` directory is a separate FastAPI/PostGIS/Redis property-service skeleton with seed examples and deployment requirements; the frontend audit does not certify that backend as a live production integration. No PWA manifest/service-worker registration was found in the deployed entry point, and no offline functionality was added or claimed.

## Corrective engineering

The release improves existing interfaces rather than introducing a new feature set:

- Added mobile Features discovery, preserved the desktop section destinations, and restored the missing successful-profile Sources anchor.
- Made optional storage reads/writes defensive; malformed pinned preferences and blocked storage no longer crash the dashboard.
- Added request-generation checks so stale ZIP responses cannot replace newer results; failed copy actions no longer announce success.
- Replaced nested interactive tile controls with sibling native selection and Pin/Unpin buttons. Both remain keyboard-operable; pin controls remain visible and have practical touch dimensions.
- Replaced broad page overflow clipping with responsive sizing, safe-area/form improvements, and readable chart-data disclosures.
- Scoped real-estate calculations to the actual profile snapshot and synthetic transfer histories to the property snapshot. Refreshing a source for the same ZIP no longer reuses obsolete cached values merely because its ZIP/property identifier is unchanged.
- Added explicit sports/odds empty states while retaining the original sample dates.
- Isolated unconnected comparison actions and replaced inert informational controls with appropriate non-button presentation or an actual destination, preserving the experimental implementation for future integration.

## Verification contract and evidence

This component audit used source review, route/composition inventory and diff review. It did not start additional browser runners while other application tests were consuming the shared host.

Focused regression tests in `tests/real-estate-cache.test.mjs` verify that a new source snapshot for the same ZIP recalculates values, and that property-history cache reuse requires the same property snapshot. They can run with Node.js 24 using:

```sh
node --test tests/*.test.mjs
```

The production build command is `npm run build` (`tsc -b && vite build`). Browser tests and their final results, the complete required viewport matrix, accessibility output, preview smoke tests and production identity checks must be read from the final ecosystem release report. Do not infer a passing result from this report's existence or from a successful page render. No standalone lint script existed in the original ZipScope package.

## Quality scorecard and remaining limitations

| Requested category | Evidence available from this audit | Scoring limitation |
|---|---|---|
| Mobile navigation and discovery — 20% | All composed sections and toolbar actions inventoried; missing Sources destination repaired | Final browser parity checks required |
| Functional completeness — 20% | Connected workflows distinguished from placeholders; copy and cache failure cases corrected | Live peer comparison and sports/odds adapters remain unconnected |
| Responsive design — 15% | Shared sizing and form corrections; no reliance on global overflow hiding | Required viewport/browser measurements belong to final run |
| Cross-browser compatibility — 10% | Standards-based controls and fallback behavior | No physical-device certification |
| Performance — 10% | Request coordination and source-scoped caches reviewed | No field LCP/INP/CLS or mobile-hardware benchmark claimed |
| Stability and error handling — 10% | Storage, stale-response, cache, copy and empty-state cases addressed | External provider outages remain possible |
| Accessibility — 10% | Native sibling controls, focus and chart-data access improved | Automated checks do not establish full WCAG 2.2 AA or screen-reader certification |
| Visual consistency — 5% | Existing Modern/Classic identities preserved | Final screenshot inspection required |

No numerical 95/100 score is invented. Important limitations remain explicit: static candidate bands, illustrative comparisons and long-range scenarios, synthetic comparable properties, demo sports/odds, limited county-record coverage, external-source availability, browser export constraints and unavailable physical-device/assistive-technology testing. These limitations cannot be turned into working integrations by adding keys alone.

## Release record

Final local validation: **21 distinct browser cases pass** across Chromium, WebKit and Firefox, covering both presentations, all 16 requested widths, landscape/resize state, section/Source/chart access, stored preference corruption, denied writes, search, pins, themes, clipboard rejection and provider failures. Three of those cases audit both presentations: six view/engine accessibility audits report no violations for the selected WCAG 2.2 AA rule tags. The two cache regression tests and production build pass. Final installed-tree dependency audit reports zero known vulnerabilities. No physical-device or full WCAG certification is claimed.

Resize testing found and repaired closed-menu overflow and a stale chart tooltip extending beyond the tablet viewport in Firefox. Tooltip placement is bounded within the chart, with textual data still available. Contrast fixes cover normal text and links; native meter roles and named SVG marks preserve accessible data. Reduced-motion behavior now also stops tile entrance transitions, which otherwise transiently reduced text contrast.

Final assets: JavaScript **864.01 kB**, gzip **246.57 kB**; CSS **147.35 kB**, gzip **27.48 kB**. The large existing bundle warning remains visible. No field Core Web Vitals result is invented. Build uses the explicit TypeScript Vite configuration and emits no-store release identity metadata.

Machine-readable final evidence is saved in `docs/mobile-validation.json`. Source changes are on `codex/scope-mobile-stabilization-2026-11-29`, with the backup branch/recovery tag above pushed. Commit and preview references are appended after publishing. The required preview smoke gate is subject to owner-account Vercel access; public production URLs alone do not prove this update is deployed. Production is not promoted without passing that gate.

Implementation commit: `ae62eb19ce41a1bdd04470d66a0825a3b3a08a07`; [draft PR #1](https://github.com/zerodeadair/zipscope/pull/1). Both Git-triggered preview projects built successfully: `zipscope` (GitHub deployment `8152855982`, dashboard `HGHdgtQgy1xXwqdSnk1d3cw1JL8x`) and `zipscope-sports-intel` (`8152861484`, dashboard `Hcz4wbtNs5BUF3WyXfK62zJF2yAg`).

- [ZipScope preview](https://zipscope-git-codex-scope-mobile-st-f0897e-zerodeadairs-projects.vercel.app/)
- [ZipScope sports-intel preview](https://zipscope-sports-intel-git-codex-sc-8ccc09-zerodeadairs-projects.vercel.app/)

Both `/release.json` requests returned 302 redirects to Vercel sign-in. Owner-authenticated preview smoke testing and production promotion remain **blocked**, not passed. The connected Vercel account lacks the owner's project/team access, and CLI sign-in has not completed. Protection was retained and no manual deployment substituted for the Git integration. Main remains at the recovery commit. Documentation-only follow-up commits do not alter the above tested implementation.

## Local access follow-up — November 29

The ecosystem's Windows launcher now starts ZipScope at `http://127.0.0.1:5174/` alongside the other Scope apps. When explicitly started by that launcher, a development-only navigation bridge keeps app switching local and makes the Scope logo return to the local apps/report page. The production build receives no bridge script. See README for the launcher instructions.

Playwright now uses an isolated strict test port 5176 and generates a real HTML report at `artifacts/test-report`, linked from `http://127.0.0.1:5173/local/`. The follow-up production build and all **7 Chromium browser cases passed**. A separate browser smoke check verified Zip's local page, local navigation and report access. The prior 21-case three-engine mobile record remains evidence for the earlier implementation; this tooling follow-up is not a new full three-engine run. The existing bundle-size warning remains unchanged. Owner-authenticated preview validation and production promotion are still gated as described above.
