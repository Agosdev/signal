# Signal · Portfolio review

December 30, 2026 · Node 22.23.4 · Next.js 16.5.3 · React 19.3.1

## Baseline and priorities

The workspace had no Git metadata. A separate temporary baseline preserved the source and original export. Before application edits, the full journey from a topic through selection, comparison, creation, editing and reload passed at all three sizes. The initial axe scans returned zero violations. Inspection also covered behavior and visual details that a scan alone cannot establish.

[All 24 captures, paired by viewport and stage](screenshots/README.md)

**P0** · No blocker reproduced in the main journey.

| Priority | Observed issue | Change and rationale |
| --- | --- | --- |
| P1 | Navigation only changed React state. There was no internal history entry for Back or direct access. | Added three hash views with bounded filters, page, ordering and competitors. Fragments keep the same static file on reload. |
| P1 | Stored records could contain empty required fields, duplicate references or no customer evidence. | Validate before reading and writing. Keep invalid data untouched, report the issue and prevent overwrite. |
| P1 | Saving returned to Overview with no explicit success message. Selection counts lacked live status. | Added polite confirmation and selection announcements, including distinct create and edit messages. |
| P1 | Field borders measured 1.51:1 on white. Chart lines relied on color for identification. | Raised input border contrast to 3.36:1 and matched the negative series to a dashed legend sample. Retained daily counts and topic buttons. |
| P2 | Table excerpts looked like static text. Missing coverage was unexplained. | Underlined inspectable excerpts, highlighted selected rows and explained the meaning of unassessed cells. |
| P2 | Stacked filters occupied much of the small screen. Save followed the full evidence list. | Paired short filters and competitor options on mobile. Kept Save visible while scrolling and labeled evidence removal by ID. |
| P2 | The first HTTP run requested a missing root favicon. | Added a small vector mark using the existing identity under the configured base path. |

## Evidence and test scope

- Overview compares 300 vs 250 comments and 120 vs 90 negative comments. Identity verification leads to 42 current and 30 previous negative comments. Unit tests check both distributions, date totals, combined filters, relative growth vs percentage points, selection, malformed records and link parsing.
- The browser journey selects two customer comments and one market observation, saves a high-priority recommendation, edits its title, reloads and reopens it. Other paths exercise pagination, empty search, invalid storage, Back, direct access and reload.
- Keyboard checks cover the chart, table, competitor detail, form submission, Escape, restored focus, visible outlines and reduced motion. Visual inspection covered the saved PNGs. These checks address parts of WCAG 2.2 including color, non-text contrast, keyboard access, focus, naming and status messages. They do not establish comprehensive AA conformance.
- Calculated contrast on #F7F8FA is 15.31:1 for body text, 5.97:1 for secondary text, 5.77:1 for blue and 3.16:1 for input borders. The dashed series is 5.02:1 on white.
- A first revised run failed six checks across viewports. Axe detected a topic label mismatch introduced during revision. The storage assertion also matched Next's live region. Retained visible label text with a supplemental description and scoped the assertion to main.

## Static delivery and cost

The HTTP server maps only the export to the project path on loopback. Chrome fetched the actual CSS, JS, icon and lazy chart chunks. Nine distinct HTML resource references resolved under /signal/ and .nojekyll was present. The three views share one exported document. GitHub Pages hosting and publication were outside the run.

| Export measurement in bytes | Baseline | Revised |
| --- | ---: | ---: |
| All files | 1,448,207 | 1,454,616 |
| All JavaScript | 1,392,366 | 1,394,940 |
| All CSS | 11,222 | 12,786 |
| Sum of individually gzipped files | 440,192 | 442,530 |

These are filesystem totals, including unused chunks and error documents. They do not measure first-load transfer or runtime latency. Production dependencies stayed unchanged. The existing axe-core version became an explicit test dependency. Evidence grouping now depends on selected IDs instead of recomputing on each keystroke. Set lookups replace repeated concatenation and scans during storage validation.

## Limits

No Lighthouse executable was available. Chrome emulated mobile touch and dimensions. Physical devices, assistive technology announcements, other engines and actual Pages hosting remain unverified. Drafts and unsaved selections are session state. A malformed storage list blocks writes until repaired or cleared. The demo has no automatic recovery or cross-device sync. No usability research was performed.

## Final verification and recommendation

| Check | Result |
| --- | --- |
| ESLint and strict TypeScript | Passed |
| Vitest | 6 passed |
| Static Pages build | Passed |
| Playwright over HTTP | 18 passed in 1.5 minutes, six per viewport |
| axe-core 4.14.1 | No violations reported in 12 scans |
| Hero journey diagnostics | No console warnings, console errors, uncaught page errors, failed HTTP statuses or hydration errors observed |
| Document width | No horizontal overflow at the four captured states per viewport |

Ready for a portfolio demo within the tested scope. No deployment, commit or push was performed.

### File inventory

- Application changes in `app/page.tsx`, `app/navigation.ts`, `app/domain.ts`, `app/drawer.tsx`, `app/overview.tsx`, `app/trend.tsx`, `app/style.css` and `app/icon.svg`.
- Verification changes in `app/domain.test.ts`, `e2e/flow.spec.ts`, `e2e/serve.py`, `playwright.config.ts`, `package.json` and `package-lock.json`.
- Documentation in `README.md`, `docs/case-study.md`, `docs/report.md` and `docs/screenshots/` with an index and paired captures. Earlier MVP screenshots at the top of docs were left intact.
