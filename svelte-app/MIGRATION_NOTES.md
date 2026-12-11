# Angular 15 → Svelte 5 migration notes

How every construct listed in [`../docs/ANGULAR_FEATURE_COVERAGE.md`](../docs/ANGULAR_FEATURE_COVERAGE.md)
was translated. The coverage document names Svelte 4 equivalents (`export let`, `$:`, stores,
`<slot>`, `on:click`, `createEventDispatcher`); this port uses the Svelte 5 runes equivalents instead.
Paths below are relative to `svelte-app/src/`.

## Decisions

* **Side by side.** Standalone `svelte-app/` with its own `package.json`; the Angular app is untouched.
* **Plain Vite SPA, not SvelteKit.** The Angular app is a client-only SPA with mock data; a small
  History-API router (`lib/router.svelte.ts`, under 100 lines) covers the route rules it needs.
* **Copied, not shared, data.** `models.ts`, `mock-data.ts`, `constants.ts` are copies so either app can
  be deleted independently. Keep them in sync with `src/app/core/` if the mock data ever changes.
* **Fixed clock.** `lib/config.ts` keeps `referenceDate = 2026-11-18T09:00:00Z`; all date-only values
  are formatted in UTC so output matches Angular's `date` pipe.
* **Immutable state updates.** `$state` arrays are replaced (not mutated) on status updates and alert
  acknowledgement, mirroring the `BehaviorSubject.next()` semantics.

## 1. Architecture & modules

| Angular | Svelte 5 | Where |
|---|---|---|
| Root `NgModule` + `bootstrap` | `mount(App, { target })` | `main.ts` |
| Core module with `@Optional() @SkipSelf()` guard | Removed; module-level singletons | `lib/services/*` |
| Shared module | Removed; components imported directly | – |
| Lazy-loaded feature modules (`loadChildren`) | `{#await import('./routes/…')}` – separate chunks | `App.svelte` |
| Feature routing modules (`forChild`) | Entries in `matchRoute()` | `lib/router.svelte.ts` |

## 2. Routing

| Angular | Svelte 5 | Where |
|---|---|---|
| `redirectTo` / wildcard `**` | `matchRoute()` returns `redirect: '/dashboard'`; `App` calls `navigate(…, { replace: true })` | `lib/router.svelte.ts`, `App.svelte` |
| `routerLink`, `routerLinkActive` | `<a href use:link>` + `isActive()` from `router.path` | `lib/router.svelte.ts`, `lib/layout/Sidebar.svelte` |
| Child route `:id` + nested `<router-outlet>` | `/reports/:id` parsed to `route.id`; `Reports` renders `FindingDetail` drawer when set | `routes/reports/Reports.svelte` |
| `ActivatedRoute.paramMap` | `id` prop | `routes/reports/FindingDetail.svelte` |
| `ActivatedRoute.queryParamMap` | `new URLSearchParams(router.search)` in `$effect.pre` | `routes/reports/Reports.svelte` |
| `Router.navigate` + `queryParams` / `queryParamsHandling: 'preserve'` | `navigate(path + queryString({…}))`, `navigate(path + router.search)` | Dashboard, Reports, FindingDetail |
| `NavigationEnd` + `data.title` + `Title` | `$effect` setting `document.title = "<title> \| SecureScope 360"` | `App.svelte` |
| `scrollPositionRestoration: 'top'` | `navigate()` scrolls to top when the path changes | `lib/router.svelte.ts` |

## 3. Dependency injection & services

| Angular | Svelte 5 | Where |
|---|---|---|
| `@Injectable({ providedIn: 'root' })` | Exported singleton (`securityData`, `findingQuery`, `notifications`) | `lib/services/*` |
| `InjectionToken` + `useValue` + `@Inject()` | `DEFAULT_APP_CONFIG` constant; `SecurityDataStore` takes config as a constructor argument (tests pass their own) | `lib/config.ts` |
| Service-to-service injection | `createFindingQuery(securityData)` | `lib/services/finding-query.ts` |
| Injection into pipes | Plain functions whose `reference` argument defaults to the config | `lib/format.ts` |
| `BehaviorSubject` state | `$state` class fields / `$state` object in `.svelte.ts` modules | `security-data.svelte.ts`, `notifications.svelte.ts` |
| `map`, `combineLatest`, `switchMap`, `filter`, `startWith`, `takeUntil` | `$derived` / `$effect`; no subscriptions to tear down | page components |

## 4. Components & templates

| Angular | Svelte 5 | Where |
|---|---|---|
| `@Input()` | `let { … } = $props()` | every component |
| `@Output()` + `EventEmitter` | Callback props (`oncardclick`, `onseverityselect`, `onacknowledge`, `onfilterchange`, `onrowselect`, `onsortchange`, `onmenutoggle`) | StatCard, RiskDistribution, RecentAlerts, FindingsFilter, FindingsTable, Header |
| Content projection (default + `[panel-actions]`) | `children` and `actions` snippets, `{@render …}` | `lib/components/Panel.svelte` |
| Inline vs external template/styles | Single `.svelte` file with scoped `<style>` | all |
| `:host` styling | Styles moved to the component's root element | Panel and others |
| Getters as computed values | `$derived` (`gradient`, `maxValue`, `netChange`, `cssClass`) | DonutChart, BarChart, IncidentTrend, StatusBadge |
| `OnInit` / `OnDestroy` / `OnChanges` | `$effect` / `$effect.pre` (with cleanup), `$derived` on props | Reports, FindingDetail, FindingsFilter, `actions.ts` |
| `@ViewChild` + `ElementRef` | `bind:this={searchInput}` | `routes/reports/FindingsFilter.svelte` |
| `@HostListener('document:keydown…')` | `<svelte:document onkeydown>` | FindingsFilter (`/`), FindingDetail (Esc) |
| `@HostBinding` | Action setting class/attributes | `lib/actions.ts` (`severityHighlight`) |

## 5. Template syntax

| Angular | Svelte 5 |
|---|---|
| `{{ }}` | `{ }` |
| `[prop]`, `[attr.x]`, `[class.x]`, `[style.x.px]`, `[style.width.%]` | `prop={}`, `aria-…={}`, `class:x`, `style:height="{v}px"`, `style:width="{v}%"` |
| `(click)`, `(change)`, `(keydown.enter)`, `(ngSubmit)` | `onclick`, `onchange`, key check in `onkeydown`, `onsubmit` + `preventDefault()` |
| `*ngFor` with `index`, `odd`, `trackBy` | `{#each items as item, i (item.id)}`, `i % 2` |
| `*ngIf` / `else` / `async as x` | `{#if}{:else}`; state is read directly, no `async` |
| `ngSwitch` | `{#if}{:else if}{:else}` |
| `[ngClass]` | `class="toast-{type}"`, `class={…}` / `class:` |
| `<ng-container>`, `<ng-template>` | `{#if}` blocks / snippets |

## 6. Forms

| Angular | Svelte 5 | Where |
|---|---|---|
| Template-driven `[(ngModel)]` + `(ngModelChange)` | `bind:value` / `bind:checked` + `onchange` → `onfilterchange` callback | `routes/reports/FindingsFilter.svelte` |
| Reactive form (`UntypedFormBuilder`, `formControlName`, `[ngValue]`) | `$state` fields `status`, `comment` + `bind:value` | `routes/reports/FindingDetail.svelte` |
| `required`, `minLength(10)`, `maxLength(300)`, `statusChangedValidator` | Pure `validateStatusForm()` + `$derived` errors | `FindingDetail.svelte` (module script) |
| `dirty` / `touched` / `markAllAsTouched` / `reset` / `ng-invalid` | `statusTouched`, `commentTouched`, `commentDirty` flags drive the error messages, `resetForm()` | `FindingDetail.svelte` |
| `[disabled]` bound to validity | `disabled={invalid}` | `FindingDetail.svelte` |

## 7. Pipes

| Angular pipe | Svelte 5 (`lib/format.ts`) |
|---|---|
| `relativeTime` | `relativeTime(iso, reference = config.referenceDate)` |
| `truncate:n` | `truncate(text, limit = 40, suffix = '…')` |
| `dueStatus` | `dueStatus(dueDate, reference = config.referenceDate)` |
| `date:'dd MMM yyyy[, HH:mm]':'UTC'`, `'dd MMM'` | `formatDate(iso, 'dd MMM' \| 'dd MMM yyyy' \| 'dd MMM yyyy, HH:mm')`, always UTC |
| `number:'1.1-1'`, default grouping | `formatNumber(value, minFraction?, maxFraction?)` (en-US) |
| `percent:'1.0-0'` / `'1.1-1'` | `formatPercent(ratio, minFraction, maxFraction)` |
| `lowercase` | `.toLowerCase()` in `SeverityBadge.svelte` |
| `async` | not needed – runes are read directly |

## 8. Directives

| Angular | Svelte 5 | Where |
|---|---|---|
| `[appSeverityHighlight]` (`@HostBinding`) | `use:severityHighlight={severity}` action | `lib/actions.ts`, `FindingsTable.svelte` |
| `[appScoreColor]` (`ElementRef` + `Renderer2` + `OnChanges`) | `use:scoreColor={score}` action with `update()` | `lib/actions.ts`, Dashboard, DomainOverview |

## 9. Testing

| Angular (Jasmine/Karma) | Vitest | Tests |
|---|---|---|
| `security-data.service.spec.ts` | `tests/security-data.test.ts` | 7 |
| `finding-query.service.spec.ts` | `tests/finding-query.test.ts` | 7 |
| `csv-export.service.spec.ts` | `tests/csv-export.test.ts` | 3 |
| `pipes.spec.ts` | `tests/format.test.ts` | 3 |
| `stat-card.component.spec.ts` | `tests/StatCard.test.ts` | 2 |
| `app.component.spec.ts` | `tests/App.test.ts` | 2 |
| `docs/MIGRATION_VALIDATION.md` (manual) | `tests/scenarios.test.ts` – critical scenarios automated | 15 |

Visual parity (layout, colours, responsive breakpoints) still needs a manual check against
`docs/screenshots/` – jsdom has no layout engine.
