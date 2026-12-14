# Sites Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the client owner's Sites page and the site placeholder page
on invented mock data.

**Architecture:** A typed data layer (`src/lib/data`) returns sites with their
compliance in one call. Pure functions in `src/features/sites` (views, search,
counts, grouping, CSV, URL state) carry the logic and the unit tests. React
components in the same folder render it; `src/app/sites/page.tsx` is a server
component that loads the data and hands it to one client component that owns
the URL state.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 7, Tailwind CSS 4
tokens from `globals.css`, shadcn/ui Button (Base UI), lucide-react icons,
Vitest and Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-14-sites-page-design.md` (visual
reference beside it), with `DESIGN.md` and `PRODUCT.md`.

## Global Constraints

- No calls to `portal.adairevac.com.au` or any network data source; mock data
  only.
- No Tailwind arbitrary values (`bg-[#…]`, `text-[1.75rem]`); use the tokens
  in `apps/web/src/app/globals.css` (`text-display`, `text-headline`,
  `text-figure`, `text-key`, `bg-attention`, `text-attention-ink`, …).
- Copy: sentence case, Australian English. States are exactly "Complete",
  "Incomplete", "No data"; checks are "Evacuation diagram", "Emergency
  manual", "Training".
- All text rendered through JSX; no `dangerouslySetInnerHTML`.
- Controls 40px high (44px below `md`), radius 6px; sheets radius 10px;
  focus ring 2px `ring` with 2px offset.
- Named exports, except Next.js route files (`page.tsx`, `layout.tsx`,
  `loading.tsx`, `not-found.tsx`), which need default exports.

## Review Focus

1. A search with leading/trailing or double spaces, or mixed case, still
   matches (`"  NORTH  gate "` finds "Northgate…").
2. A URL with an unknown `view`, a non-numeric `site` or a site that is not in
   the result falls back to defaults without crashing.
3. Site names with `&`, quotes, commas and street lines with a line break
   survive the CSV round trip (each record parses back to the same fields).
4. A name or street starting with `=`, `+`, `-` or `@` is neutralised in the
   CSV.
5. A view and search that match nothing show the "No results" state, not an
   empty list.

---

## File structure

```text
apps/web/public/brand/                      logo files, copied as supplied
apps/web/src/lib/data/types.ts              Site, CheckKey, CheckStatus
apps/web/src/lib/data/mock-sites.ts         deterministic 222-site fixture
apps/web/src/lib/data/sites.ts              getSites(), getSite(id)
apps/web/src/features/sites/logic.ts        state, views, search, counts, groups
apps/web/src/features/sites/csv.ts          sitesToCsv(), csvFileName()
apps/web/src/features/sites/url-state.ts    parse/serialise the address bar
apps/web/src/features/sites/components/     TopBar, marks, badges, CheckTotals,
                                            Toolbar, SuburbIndex, SiteList,
                                            SitePanel, states, SitesView
apps/web/src/app/sites/page.tsx             server: load data, simulate states
apps/web/src/app/sites/loading.tsx          skeleton
apps/web/src/app/sites/[id]/page.tsx        site placeholder page
```

### Task 1: Data layer and mock data

**Files:** create `src/lib/data/{types,mock-sites,sites}.ts`, test
`src/lib/data/mock-sites.test.ts`.

**Interfaces — Produces:**

```ts
export type CheckKey = 'diagram' | 'manual' | 'training';
export type CheckStatus = 'met' | 'missing';
export type Site = {
  id: number;
  name: string;
  address: {
    street: string;
    suburb: string;
    state: string;
    postcode: string;
    country: string;
  };
  checks: Record<CheckKey, CheckStatus> | null;
  managers: string[];
};
export const CHECK_KEYS: readonly CheckKey[]; // ['diagram','manual','training']
export const mockSites: readonly Site[];
export function getSites(): Promise<Site[]>;
export function getSite(id: number): Promise<Site | undefined>;
```

- [ ] Test `mockSites` proportions: 222 sites, unique IDs; 46 complete; 7 with
      `checks === null`; incomplete by missing count 1/2/3 = 141/24/4; missing
      per check diagram 22, manual 31, training 148; 37 distinct suburbs, the
      largest with 23; managers empty on exactly 3 sites, otherwise 2–15, 55
      distinct names overall; longest name 106 characters; at least one name
      with `&`, one with `'`, one with `,`, one street containing `\n`; 9
      empty postcodes and 8 empty countries; one name starting with `=`
      (CSV safety). Run, see it fail.
- [ ] Generate the fixture with a seeded PRNG (mulberry32) so it is the same on
      every run. Missing-check combinations: 4 sites missing all three; 24
      doubles = 10 diagram+training, 14 manual+training; 141 singles = 8
      diagram, 13 manual, 120 training. Names are invented from word lists.
- [ ] `getSites` resolves a copy of `mockSites`; `getSite` finds by ID.
- [ ] Run the test, see it pass. Commit `feat(sites): add typed mock site data`.

### Task 2: Site logic

**Files:** `src/features/sites/logic.ts`, test `logic.test.ts`.

**Interfaces — Produces:**

```ts
export type SiteState = 'complete' | 'incomplete' | 'no-data';
export type View =
  | 'all'
  | 'incomplete'
  | 'complete'
  | 'no-data'
  | 'missing-diagram'
  | 'missing-manual'
  | 'missing-training';
export function siteState(site: Site): SiteState;
export function checksMet(site: Site): number | null;
export function matchesSearch(site: Site, query: string): boolean;
export function inView(site: Site, view: View): boolean;
export function filterSites(
  sites: readonly Site[],
  view: View,
  query: string
): Site[];
export function stateCounts(
  sites: readonly Site[]
): Record<SiteState | 'all', number>;
export function missingCounts(sites: readonly Site[]): Record<CheckKey, number>;
export function withData(sites: readonly Site[]): number;
export type SuburbGroup = { suburb: string; sites: Site[]; needsWork: number };
export function groupBySuburb(sites: readonly Site[]): SuburbGroup[];
export function sortSites(sites: readonly Site[]): Site[]; // suburb A–Z, then name A–Z
```

- [ ] Tests: state rules; `checksMet` null for no data; search matches name
      substring and ID substring, ignoring case and collapsing whitespace
      (Review Focus 1); each view; counts on the fixture (all 222, incomplete
      169, complete 46, no-data 7; missing 22/31/148; withData 215); groups
      sorted A–Z with `needsWork` = incomplete sites in the group.
- [ ] Implement. Collation with `localeCompare(…, 'en-AU', { sensitivity: 'base' })`.
- [ ] Pass, commit `feat(sites): add site views, search and counts`.

### Task 3: CSV export and URL state

**Files:** `src/features/sites/{csv,url-state}.ts`, tests beside them.

**Interfaces — Produces:**

```ts
export const CSV_COLUMNS: readonly string[]; // spec order, 12 columns
export function sitesToCsv(sites: readonly Site[]): string; // BOM + CRLF
export function csvFileName(date: Date): string; // adair-sites-2026-12-14.csv
export type SitesUrlState = { view: View; q: string; site: number | null };
export function parseSitesUrl(params: URLSearchParams): SitesUrlState;
export function sitesUrlSearch(state: SitesUrlState): string; // '' or '?view=…'
```

- [ ] Tests: header row equals the 12 spec columns; check values Met/Missing/No
      data; Checks met blank for no data; BOM and CRLF; quoting round trip
      with a tiny RFC 4180 parser in the test (Review Focus 3); `=SUM(A1)`
      becomes `'=SUM(A1)` (Review Focus 4); file name from a fixed date.
      URL: defaults when empty; unknown view → `all`; `site=abc` → null
      (Review Focus 2); round trip omits defaults.
- [ ] Implement. Pass, commit `feat(sites): add csv export and url state`.

### Task 4: Brand assets, top bar, marks and badges

**Files:** `public/brand/adair-interactive-logo.png`, `public/brand/ai-mark.png`
(copied unchanged from the vault's `Branding/assets/logos/`);
`components/{top-bar,status-mark,state-badge}.tsx`, test `status-mark.test.tsx`.

**Interfaces — Produces:** `TopBar()`, `StatusMark({ status: CheckStatus | null; label: string; size?: 16 | 20 })`
(SVG with `role="img"` and `aria-label`), `StateBadge({ state: SiteState })`,
`CHECK_LABELS: Record<CheckKey, string>`.

- [ ] Test: `StatusMark` exposes its label to assistive tech; `StateBadge`
      renders the three words.
- [ ] Implement per DESIGN.md "Compliance marks" and "State badges". Top bar:
      skip link first, full logo ≥1024px and "Ai" mark below, logo links to
      `/sites`, Sites current, four others unavailable (`aria-disabled`,
      title "Not built yet").
- [ ] Pass, commit `feat(sites): add top bar, status marks and state badges`.

### Task 5: Sites page

**Files:** `components/{check-totals,toolbar,suburb-index,site-list,site-panel,sites-states,sites-view}.tsx`,
`app/sites/{page,loading}.tsx`, test `sites-view.test.tsx`.

**Interfaces:** `SitesView({ sites: Site[] })` (client); `SitesError()`,
`SitesEmpty()`, `SitesSkeleton()`.

- [ ] Tests (user-event): typing "northgate" narrows the list and updates the
      sentence to "Showing N of 222 sites"; pressing the Training total sets
      `aria-pressed` and lists only sites missing training; a chip and a search
      that match nothing show "No sites match" (Review Focus 5); selecting a
      site name shows its panel heading; fewer than 8 sites hides the totals
      and search.
- [ ] Implement per the spec's Parts, Views, Export, Small portfolios and
      Responsive sections. URL state through `useSearchParams` +
      `router.replace(…, { scroll: false })`. Server page reads
      `simulate=loading|error|empty`.
- [ ] Pass, commit `feat(sites): build the sites page`.

### Task 6: Site placeholder page

**Files:** `app/sites/[id]/{page,not-found}.tsx`.

- [ ] Back link, name, ID, address, state badge, three checks, the line "The
      site page is the next screen to be built."; unknown ID → `notFound()`.
- [ ] Commit `feat(sites): add site placeholder page`.

### Task 7: Verify and record

- [ ] `npx turbo run lint typecheck test build --filter=web` passes.
- [ ] Playwright screenshots at 1440, 1024, 768 and 390; keyboard pass; check
      all four states.
- [ ] `impeccable detect` on changed files; fix findings.
- [ ] Add N-04, N-05, N-06 to `docs/user-stories.md`; add the new components
      to `DESIGN.md`. Commit `docs: record sites page stories and components`.
