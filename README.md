# Signal — Research & Market Intelligence

A static research workspace for digital payments. Follow a customer complaint through competitive research to a product recommendation with traceable evidence. All companies, comments, observations and analysis are simulated.

![Signal overview](docs/screenshots/after/1440x900-overview.png)

AI assisted development, testing and documentation. [Read the case study](docs/case-study.md) or [compare the before and after screenshots](docs/screenshots/README.md).

## Run locally

Use Node 22, npm and a POSIX shell.

```sh
cd ~/Projects/signal
nvm install 22
nvm use
npm ci
npm run dev
```

Open http://localhost:3000. The app uses English labels, fixed UTC dates and local browser storage. No credentials or external services are required at runtime.

## Walkthrough

1. In Overview, choose Identity verification. The current window contains 42 such complaints among 120 negative comments.
2. Open a comment and select it. Select another row, then choose Compare in market.
3. Compare up to three fictional products. Inspect a cell and select an observation. Not assessed indicates missing evidence.
4. Create an opportunity. Record a finding, recommendation, limitations and manual priority. One customer comment is required. Market evidence is optional.
5. Save, reopen the opportunity from Overview, edit it and reload. Saved evidence references resolve against the original dataset.

## Verify and export

```sh
npm run lint
npm run typecheck
npm test
npm run build:pages
node scripts/check-export.mjs
npm run test:e2e
```

On macOS the browser tests use installed Google Chrome. Elsewhere run `npx playwright install chromium` first, or use `CHROME=chrome npm run test:e2e` with installed Chrome. Playwright launches a Python 3 static server on loopback port 4381 and opens the actual Pages build in Chrome. It refreshes the final PNGs in `docs/screenshots/after/`. Install Python 3 before running browser tests.

For a manual check after the Pages build, run `python3 e2e/serve.py` and open [Overview](http://127.0.0.1:4381/signal/), [filtered research](http://127.0.0.1:4381/signal/#research?topic=Identity+verification&tone=Negative) or [Market Intelligence](http://127.0.0.1:4381/signal/#market). Stop this manual server before running the tests.

The App Router exports to `out/`. The Pages script builds for a repository named `signal` with a compiled base path of `/signal` and includes `.nojekyll` for Next assets. Use `npm run build` for a root site or `BASE_PATH=/another-name npm run build` for a different subdirectory. Rebuild after changing the path. Serve the contents of out at the corresponding URL prefix. The [Pages workflow](.github/workflows/pages.yml) runs checks on pull requests to main. Only successful main pushes or manual main runs in Agosdev/signal can publish. Choose GitHub Actions as the Pages source. The deploy job receives only the tested out directory. See [release checks](docs/release.md).

## Architecture

- **app/data.ts** generates 550 unique records with seeded day and source assignments. The two 30-day windows end on December 28 and November 28, 2026. Dates never depend on the system clock.
- **app/domain.ts** owns pure filtering, counts, date buckets, percentages and selection. Storage functions take a narrow storage interface so tests can exercise writes and reads in memory.
- **app/page.tsx** holds workspace state. One route keeps filters, sort order, pagination and evidence selections across views. Changing filters or competitors leaves selected evidence intact. Saving a new opportunity clears the selection.
- **app/navigation.ts** encodes each view in the URL fragment, validates parameters and bounds page numbers. Switching views pushes a history entry. Filter changes replace the current entry.
- **app/overview.tsx** computes both fixed reports once. Volume change uses the previous volume as denominator. Sentiment deltas compare period shares in percentage points. Topic shares use negative feedback only. The earlier window has no comparison.
- **app/trend.tsx** loads Recharts on demand. Daily counts are also available as a table. Topic bars are named buttons with counts and percentages.
- **app/drawer.tsx** uses a native modal with Escape and focus restoration. The editor stores evidence IDs with the written recommendation under `signal:v1`.
- **app/style.css** combines Tailwind utilities and responsive CSS. Mobile comparison groups observations by topic. Reduced motion disables transitions and drawer animation.

## Scope

Only saved opportunities persist, on the same origin and browser profile. Drafts and working selections reset on reload. Filter and comparison state travel in the URL fragment, including search terms. Use fictional data only. Malformed storage triggers an alert and blocks writes to preserve the original data. Clearing browser storage removes saved work. There is no backend, authentication, synchronization or AI inference. Synthetic themes and repeated phrase templates illustrate the workflow and cannot establish product impact.

See the [implementation and verification report](docs/report.md) for results and screenshots.
