# Managers Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the client owner's Managers page: a searchable list with a side
panel, add and edit on their own page, permission presets, and soft remove with
restore, all on sample data held in the browser.

**Architecture:** Sample managers are built in `lib/data/` from the manager
names already on the sample sites. A client store (React context) in the
`/managers` layout holds the session's changes, so the list, add and edit pages
share them during client navigation and lose them on reload. Pure functions in
`features/managers/` do filtering, permission rules and validation, and carry
the tests. The top bar and `<main>` move from `sites/layout.tsx` to a shared
`(portal)/layout.tsx`.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 7, Tailwind CSS 4
tokens, shadcn/ui on Base UI, lucide-react, Vitest with Testing Library and
user-event.

**Spec:** `docs/superpowers/specs/2026-12-15-managers-page-design.md`

## Global Constraints

- Work on `dev`; commit after each task through git-manager; one-line
  Conventional Commits, lowercase, no body, no attribution. No push.
- No arbitrary Tailwind values; tokens only (`globals.css`, DESIGN.md). Avoid
  `cn()` when it combines a custom size token with a colour token.
- No password is stored anywhere, including sample data and the store.
- Sample data is deterministic (`seeded`, `pick`, `shuffle` from
  `lib/data/random.ts`). No real names: sample managers reuse the invented
  names already on the sample sites.
- Wording: the spec's exact strings ("Remove Jane Citizen? Their login is
  turned off and they move to Removed. You can restore them.", "Jane Citizen
  removed.", "Jane Citizen restored. Their login is off.", "Jane Citizen
  added.", "Changes saved.", "No managers yet", "No managers match",
  "No removed managers.", "Manager not found").
- Password rule: at least 12 characters, on add required, on edit optional.
- WCAG 2.2 AA: visible labels, errors tied with `aria-describedby`, fieldsets
  with legends, focus trapped in the dialog, 44px targets below 768px.

## Review Focus

1. **The chosen manager is removed or filtered out** while the panel shows
   them: the panel closes (or follows them into Removed) without a crash.
2. **Duplicate username on edit:** the manager's own username is not reported
   as taken, but another manager's is, ignoring case.
3. **Unticking View** in an area clears its other ticks; ticking a non-view tick
   ticks View; presets then still allow single changes.
4. **Edit of an unknown or removed id** (`/managers/999/edit`) shows "Manager
   not found", not a blank form.
5. **Search with mixed case and spaces** (" JANE ") matches by name, username
   and email.

---

### Task 1: Permissions and sample managers

**Files:**

- Create: `apps/web/src/lib/data/permissions.ts`,
  `apps/web/src/lib/data/managers.ts`,
  `apps/web/src/lib/data/mock-managers.ts`
- Test: `apps/web/src/lib/data/managers.test.ts`

**Interfaces:**

- Produces: `PermissionKey` (string union), `PERMISSIONS: readonly { key:
PermissionKey; area: string; label: string }[]` (43, in the spec's order),
  `PERMISSION_AREAS: readonly string[]` (14); `Manager = { id: number;
firstName: string; lastName: string; username: string; email: string; phone:
string | null; siteIds: number[]; permissions: PermissionKey[]; loginEnabled:
boolean; removedOn: IsoDate | null }`; `mockManagers: readonly Manager[]`;
  `getManagers(): Promise<Manager[]>` (a copy).

- [ ] **Step 1: Write the failing tests**: `has 43 permissions in 14 areas with
  unique keys`; `builds one manager per distinct name on the sample sites`;
      `gives each manager exactly the sites that list them`; `keeps usernames and
  emails unique`; `turns login off for a few (between 1 and 10)`; `stores no
  password` (no key matching /pass/i on any manager); `starts with no one
  removed`; `is the same on every run`.
- [ ] **Step 2: Run** `npm exec -w web -- vitest run src/lib/data/managers.test.ts`.
      Expected: FAIL, module not found.
- [ ] **Step 3: Implement.** Permission labels and order from
      `docs/user-stories.md` ("The 43 permissions, by area"); keys in kebab case
      (`tenants-add`). Managers from the distinct names in `mockSites[].managers`;
      username `first initial + last name`, lower case, a digit added on a clash;
      emails on `example.com`; phone `04xx xxx xxx` for about 3 in 4. The three
      presets live here in `permissions.ts` (`PRESETS: Record<'view-only' |
'edit-records' | 'everything', PermissionKey[]>`, contents from the spec's
      Presets table) because both the sample data and the form use them; each
      manager gets one, a few get custom ticks.
- [ ] **Step 4: Run** the test. Expected: PASS.
- [ ] **Step 5: Commit** `feat(managers): add permissions and sample managers`.

### Task 2: Managers logic and address state

**Files:**

- Create: `apps/web/src/features/managers/logic.ts`,
  `apps/web/src/features/managers/url-state.ts`
- Test: `apps/web/src/features/managers/logic.test.ts`,
  `apps/web/src/features/managers/url-state.test.ts`

**Interfaces:**

- Consumes: Task 1 types, `PRESETS`, `PERMISSIONS`.
- Produces: `ManagerView = 'all' | 'login-on' | 'login-off' | 'removed'`;
  `fullName(m)`; `filterManagers(managers, view, q): Manager[]` (sorted by last
  then first name); `viewCounts(managers): Record<ManagerView, number>`;
  `permissionSummary(keys): { area: string; verbs: string }[]`;
  `toggle(keys, key, on): PermissionKey[]` (view-follows rule); `ManagerDraft`
  (form fields as strings plus siteIds, permissions, loginEnabled, password);
  `validateManager(draft, others, mode: 'add' | 'edit'): Partial<Record<keyof
ManagerDraft, string>>`; `removeManager(m, today)`, `restoreManager(m)`;
  `ManagersUrlState = { view; q; manager: number | null }`,
  `parseManagersUrl`, `managersUrlSearch`.

- [ ] **Step 1: Write the failing tests**: search matches name, username and
      email, ignoring case and outer spaces; removed managers appear only in
      Removed; counts per view; sorted by last name; summary lists only ticked
      areas in form order ("Tenants: view, add, update"); ticking Add ticks View;
      unticking View clears the area; validation: each required field, email
      format, username taken by another (case-insensitive) but not by the same
      manager on edit, password under 12 on add, empty password allowed on edit,
      no site, no permission; remove sets login off and today's date; restore
      clears the date and keeps login off; URL round trip and bad values.
- [ ] **Step 2: Run** both files. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** to pass.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(managers): add managers filtering, permissions and validation rules`.

### Task 3: Shared portal layout and the top bar

**Files:**

- Create: `apps/web/src/app/(portal)/layout.tsx` (TopBar and `<main id="main">`,
  moved from `sites/layout.tsx`)
- Delete: `apps/web/src/app/(portal)/sites/layout.tsx`
- Modify: `apps/web/src/features/sites/components/top-bar.tsx` (Managers
  becomes a link; current on `/managers` exactly; Sites current on `/sites`
  exactly; each underlined under its own area)
- Test: `apps/web/src/features/site/components/site-components.test.tsx`
  (top bar tests)

- [ ] **Step 1: Failing test:** `links to Managers and marks it current on the
  managers list` (mock `usePathname` to `/managers` for that test).
- [ ] **Step 2: Run.** Expected: FAIL (no Managers link).
- [ ] **Step 3: Implement**, then delete `apps/web/.next/types` if typecheck
      reports stale routes.
- [ ] **Step 4: Run** tests and `npx turbo run typecheck --filter=web`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(managers): share the portal layout and link managers in the top bar`.

### Task 4: Store, list and panel

**Files:**

- Create: `apps/web/src/features/managers/store.tsx` (`ManagersProvider`,
  `useManagers()` → `{ managers, add, update, remove, restore }`, plus a
  one-shot `status` message), `apps/web/src/app/(portal)/managers/layout.tsx`
  (provider from `getManagers()`), `apps/web/src/app/(portal)/managers/page.tsx`,
  `apps/web/src/app/(portal)/managers/loading.tsx`,
  `apps/web/src/features/managers/components/managers-view.tsx`,
  `manager-list.tsx`, `manager-panel.tsx`, `remove-dialog.tsx`,
  `managers-states.tsx`; shadcn `alert-dialog` (`npx shadcn@latest add
alert-dialog` from `apps/web`)
- Test: `apps/web/src/features/managers/components/managers-view.test.tsx`

**Interfaces:**

- Consumes: Tasks 1 and 2; Sites components `SearchField`, `useWideScreen`,
  `PageHead` pattern; site names from `mockSites` for the panel.
- Produces: `useManagers()` for Task 5.

- [ ] **Step 1: Failing tests:** search by email finds one manager; view chips
      show counts and filter; choosing a row opens the panel with site names and
      the permission summary; Remove asks, then moves them to Removed and says
      "… removed."; Restore in Removed brings them back with login off and says
      so; a chosen manager that is removed closes the panel; the address keeps
      `q`, `view` and `manager`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement**, following the Sites list's behaviour (panel hidden
      until chosen, whole row clickable, narrow screens replace the list, focus
      returns to the row on close, status in a polite live region).
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(managers): build the managers list and panel`.

### Task 5: Add and edit form

**Files:**

- Create: `apps/web/src/app/(portal)/managers/new/page.tsx`,
  `apps/web/src/app/(portal)/managers/[id]/edit/page.tsx`,
  `apps/web/src/features/managers/components/manager-form.tsx`,
  `site-picker.tsx`, `permission-grid.tsx`; shadcn `checkbox` and `switch`
- Test: `apps/web/src/features/managers/components/manager-form.test.tsx`

- [ ] **Step 1: Failing tests:** Save with an empty form lists every required
      error at the top and focuses the list; each error is tied to its field;
      "View only" ticks the views and downloads but not View Manager List;
      ticking Add Site Tenant ticks View Site Tenants; site search narrows the
      list and "Select all shown" ticks only those; a valid add returns to the
      list with the new manager chosen and "… added."; edit keeps the username
      without a "taken" error and an empty password; `/managers/999/edit` shows
      "Manager not found"; Cancel with changes asks first.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Router navigation back to `/managers?manager={id}`;
      a `beforeunload` guard while dirty; the password is only validated, never
      passed to the store.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(managers): add the manager form with presets and permission grid`.

### Task 6: Design record, checks and look

**Files:**

- Modify: `DESIGN.md` (permission grid, confirmation dialog, managers row),
  `docs/user-stories.md` (built status)

- [ ] **Step 1:** Run `npx turbo run lint typecheck test build --filter=web`.
      Expected: all pass.
- [ ] **Step 2:** Playwright on the dev server at 1440, 1024, 768 and 390:
      list, panel, Removed view, form with errors, dialog. Fix what looks wrong.
- [ ] **Step 3:** Update DESIGN.md and the stories doc.
- [ ] **Step 4: Commit** `docs(managers): record the managers page components`.
- [ ] **Step 5:** Fresh whole-branch review; fix Critical and Important with a
      failing test first; list the rest as deferred.
