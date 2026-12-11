# SecureScope 360 – Svelte 5 version

A Svelte 5 port of the Angular 15 Information Security Dashboard in the repository root.
It lives side by side with the Angular app: it has its own `package.json`, lockfile and
toolchain, and nothing under the root `src/` or the Angular config files was changed.

It renders the same pages, the same mock data and the same numbers:

| Route | Page |
|---|---|
| `/dashboard` (also `/` and unknown URLs) | Posture score, KPI cards, risk distribution, incident trend, domains, alerts, asset coverage, incidents |
| `/reports` | Findings register with search, filters (`?severity=`, `?status=`, `?overdue=true`), sorting and CSV export |
| `/reports/:id` | Finding detail drawer with the status-update form |

## Prerequisites

* Node.js `^20.19.0 || >=22.12.0` (required by Vite 8). `.nvmrc` pins 22 – run `nvm use` in this folder.
  The Angular app in the root still uses Node 18.

## Run

```bash
cd svelte-app
npm ci
npm run dev        # http://localhost:5173
npm run check      # svelte-check (TypeScript + Svelte diagnostics)
npm test           # Vitest: ported unit tests + validation scenarios
npm run build      # production build in svelte-app/dist
npm run preview    # serve the production build
```

## Stack

* Svelte 5 with runes (`$props`, `$state`, `$derived`, `$effect`, snippets, callback props).
* Plain Vite SPA (no SvelteKit) with a small History-API router in `src/lib/router.svelte.ts`;
  the Dashboard and Reports pages are code-split with dynamic `import()`.
* Vitest + jsdom + `@testing-library/svelte`.
* No UI or chart libraries – same as the Angular app (CSS `conic-gradient` donut, flexbox bars).

## Project structure

```
src/
  main.ts, App.svelte, app.css   entry, shell (header, sidebar, toasts, routing), global styles
  lib/
    models.ts, mock-data.ts, constants.ts   copied from the Angular app (same values)
    config.ts                       app name, user, fixed "now" = 2026-11-18T09:00:00Z
    format.ts                       replaces the date/number/percent and custom pipes
    actions.ts                      use:scoreColor, use:severityHighlight (Angular directives)
    router.svelte.ts                routes, navigate(), use:link, query strings
    services/                       security data, finding query, CSV export, notifications
    components/                     Panel, StatCard, badges, ProgressBar, DonutChart, BarChart
    layout/                         Header, Sidebar, Toast
  routes/
    dashboard/                      Dashboard page and its 5 child components
    reports/                        Reports page, FindingsFilter, FindingsTable, FindingDetail
  tests/                            Vitest specs (see below)
```

## Tests

* `security-data`, `finding-query`, `csv-export`, `format`, `StatCard`, `App` – the 24 Angular
  unit tests ported one-to-one.
* `scenarios.test.ts` – the critical checks of `../docs/MIGRATION_VALIDATION.md`, run through the
  full app shell (routing, KPIs, drill-downs, filtering, sorting, detail drawer, status update).

Layout and colours cannot be checked in jsdom; compare visually against `../docs/screenshots/`.

See [`MIGRATION_NOTES.md`](MIGRATION_NOTES.md) for how each Angular construct was translated.
