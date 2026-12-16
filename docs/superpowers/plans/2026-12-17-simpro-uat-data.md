# Simpro UAT Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show sites, training and the training parts of reports from Simpro UAT, read only, on the developer's computer.

**Architecture:** The app already reads through a few functions in `src/lib/data`. Those functions ask `uatSettings()` whether UAT mode is on; if so they use a small server-only module, `src/lib/simpro`, that calls the UAT MCP server, maps the answers to the app's own types and keeps them in memory for an hour. Everything Simpro doesn't hold still comes from the invented data.

**Tech Stack:** Next.js 16 App Router, TypeScript, Vitest. One new package: `server-only`, which makes the build fail if the key's module is ever imported by browser code.

**Spec:** `docs/superpowers/specs/2026-12-17-simpro-uat-data-design.md`

## Global Constraints

- UAT mode needs `NODE_ENV === 'development'` and all settings present. Otherwise the app behaves as today.
- Allowed tools, and no others: `simprouat_search_sites`, `simprouat_search_jobs`, `simprouat_list_schedules`, `simprouat_list_companies`.
- The address must contain `/simprouat/`; anything else throws.
- Settings, in `apps/web/.env.local`: `SIMPRO_UAT_MCP_URL`, `SIMPRO_UAT_MCP_KEY`, `SIMPRO_UAT_COMPANY_ID`, `SIMPRO_UAT_CUSTOMER_ID`, `NEXT_PUBLIC_TEST_DATE` (`2024-11-30`).
- Every request uses `cache: 'no-store'`. Nothing from Simpro is written to disk, logged, or put in a test, doc, commit or screenshot.
- Job descriptions, notes and prices never leave `src/lib/simpro`.
- Words for a disabled change: "Read only: this comes from Simpro".

## Review Focus

- A job archived as declined, with a completed date: not training done (Task 3).
- A site in Simpro with no address, or no training at all: the page still opens, and the check is missing (Task 3).
- UAT down, key expired or daily limit reached: a plain message and a retry, never a key, address or stack trace (Tasks 2 and 4).
- Two pages opened while the first load is running: one load, not two (Task 4).
- A failed load: the next visit tries again instead of keeping the failure for an hour (Task 4).

---

### Task 1: A fixed "today" for testing

**Files:**

- Modify: `apps/web/src/lib/data/site-detail.ts` (`todayInSydney`), `apps/web/src/features/site/format.ts` (`todayIso`)
- Test: `apps/web/src/features/site/format.test.ts`

**Interfaces:**

- Produces: `todayInSydney(now?: Date): Date` and `todayIso(now?: Date): IsoDate`. With no argument they return `NEXT_PUBLIC_TEST_DATE` when it is set to a real `YYYY-MM-DD` date, else the real day in Sydney. With an argument they ignore the setting, as now.

- [ ] **Step 1: Write the failing test**

```ts
describe('todayIso with a test date', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('uses the test date only when no moment is given', () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_DATE', '2024-11-30');
    expect(todayIso()).toBe('2024-11-30');
    expect(todayIso(new Date('2026-12-17T03:00:00Z'))).toBe('2026-12-17');
  });

  it('ignores a test date that is not a date', () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_DATE', 'soon');
    expect(todayIso()).toBe(todayIso(new Date()));
  });
});
```

- [ ] **Step 2: Run it.** `npm exec -w web -- vitest run src/features/site/format.test.ts` Expected: FAIL, the first test gets the real date.
- [ ] **Step 3: Implement.** `todayIso` passes its argument on without defaulting it, so `todayInSydney` can tell the two cases apart. Read the variable as `process.env.NEXT_PUBLIC_TEST_DATE`, written out in full, or Next.js can't put it in browser code.
- [ ] **Step 4: Run the whole suite.** `npm run test -w web` Expected: PASS.
- [ ] **Step 5: Commit.** `feat(data): allow a fixed test date`

### Task 2: A connection that can only read

**Files:**

- Create: `apps/web/src/lib/simpro/settings.ts`, `apps/web/src/lib/simpro/client.ts`
- Modify: `apps/web/package.json` (add `server-only`), `apps/web/vitest.config.ts` (alias `server-only` to an empty module, since it throws outside Next.js)
- Test: `apps/web/src/lib/simpro/client.test.ts`

**Interfaces:**

- Produces:
  - `type UatSettings = { url: string; key: string; companyId: number; customerId: number }`
  - `uatSettings(env?: NodeJS.ProcessEnv): UatSettings | null`
  - `type ReadTool = 'simprouat_search_sites' | 'simprouat_search_jobs' | 'simprouat_list_schedules' | 'simprouat_list_companies'`
  - `class SimproError extends Error`
  - `createClient(settings: UatSettings, fetcher?: typeof fetch): { read(tool: ReadTool, args: Record<string, unknown>): Promise<Record<string, unknown>> }`. It adds `company_id` to every call and opens the session on the first one.

- [ ] **Step 1: Write the failing tests**

```ts
const ENV = {
  NODE_ENV: 'development',
  SIMPRO_UAT_MCP_URL: 'https://mcp.example/simprouat/mcp',
  SIMPRO_UAT_MCP_KEY: 'secret-key',
  SIMPRO_UAT_COMPANY_ID: '7',
  SIMPRO_UAT_CUSTOMER_ID: '42',
} as const;

describe('uatSettings', () => {
  it('is on only in development with every setting', () => {
    expect(uatSettings(ENV)?.customerId).toBe(42);
    expect(uatSettings({ ...ENV, NODE_ENV: 'production' })).toBeNull();
    expect(uatSettings({ ...ENV, SIMPRO_UAT_MCP_KEY: '' })).toBeNull();
  });

  it('refuses an address that is not UAT', () => {
    const live = {
      ...ENV,
      SIMPRO_UAT_MCP_URL: 'https://mcp.example/simpro/mcp',
    };
    expect(() => uatSettings(live)).toThrow('not the Simpro UAT address');
  });
});

describe('the client', () => {
  it('refuses a tool that is not on the list, before any request', async () => {
    const fetcher = vi.fn();
    const client = createClient(uatSettings(ENV)!, fetcher);
    await expect(
      client.read('simprouat_create_job' as never, {})
    ).rejects.toThrow('not a read tool');
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('asks for the right company and never caches', async () => {
    const fetcher = fakeServer({ sites: [] }); // answers the three MCP requests
    await createClient(uatSettings(ENV)!, fetcher).read(
      'simprouat_search_sites',
      { page: 1 }
    );
    const [, init] = fetcher.mock.lastCall!;
    expect(init.cache).toBe('no-store');
    expect(JSON.parse(init.body).params.arguments).toEqual({
      page: 1,
      company_id: 7,
    });
  });

  it('says what failed without the key, address or answer', async () => {
    const fetcher = vi.fn(
      async () => new Response('secret-key', { status: 401 })
    );
    const error = await createClient(uatSettings(ENV)!, fetcher)
      .read('simprouat_search_sites', {})
      .catch((e: Error) => e);
    expect(error).toBeInstanceOf(SimproError);
    expect(String(error)).not.toMatch(/secret-key|mcp\.example/);
  });
});
```

- [ ] **Step 2: Run them.** `npm exec -w web -- vitest run src/lib/simpro` Expected: FAIL, the modules don't exist.
- [ ] **Step 3: Implement with plain `fetch`.** MCP over HTTP: POST `initialize`, then the `notifications/initialized` notification, then `tools/call`. Send `Authorization: Bearer <key>`, `Accept: application/json, text/event-stream`, and the `mcp-session-id` header the first answer returns. An answer is either JSON or an event stream whose last `data:` line is the JSON. The tool's result is JSON text in `result.content[0].text`; `result.isError` means failure. `client.ts` starts with `import 'server-only'`.
- [ ] **Step 4: Run the tests again.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(simpro): add a read-only connection to simpro uat`

### Task 3: Turn Simpro records into the app's own

**Files:**

- Create: `apps/web/src/lib/simpro/map.ts`
- Modify: `apps/web/src/lib/data/site-detail.ts` (`Visit.start` and `Visit.end` become `string | null`; `jobNumber` keeps its name), and the two places that show the times: `app/(portal)/sites/[id]/page.tsx`, `features/site/components/training-visits.tsx`
- Test: `apps/web/src/lib/simpro/map.test.ts`

**Interfaces:**

- Produces:
  - Input types with only the fields used: `SimproSite {id, name, address_parts: {street, suburb, state, postcode} | null}`, `SimproJob {id, stage, status, site: {id} | null, completed_date, due_date, description}`, `SimproSchedule {job_id, staff: {name} | null, date, blocks: {start, end}[]}`. Every field but the IDs may be null.
  - `isDone(job: SimproJob): boolean`
  - `kindsOf(description: string | null): ComplianceTraining['kind'][]`
  - `type SiteTraining = { trainings: ComplianceTraining[]; visits: Visit[]; met: boolean }`
  - `trainingBySite(jobs: SimproJob[], schedules: SimproSchedule[], today: IsoDate): Map<number, SiteTraining>`
  - `toAddress(site: SimproSite): Site['address']`, with empty strings for what is missing and `'Australia'` as the country

- [ ] **Step 1: Write the failing tests**

```ts
const job = (changes: Partial<SimproJob>): SimproJob => ({
  id: 1,
  stage: 'Complete',
  status: null,
  site: { id: 10 },
  completed_date: '2024-06-01',
  due_date: null,
  description: 'Warden Training',
  ...changes,
});

it.each([
  ['Complete', null, '2024-06-01', true],
  ['Invoiced', null, '2024-06-01', true],
  ['Complete', null, null, false],
  ['Progress', null, '2024-06-01', false],
  ['Archived', '4a: Training Completed - For Invoicing', '2024-06-01', true],
  ['Archived', '3d. $0 (zero) Invoice : Fully-paid', '2024-06-01', true],
  ['Archived', '2h Declined to be archived', '2024-06-01', false],
  ['Archived', 'Archived Due to Aged', '2024-06-01', false],
  ['Archived', null, '2024-06-01', false],
])('%s, %s, %s: done is %s', (stage, status, completed_date, done) => {
  expect(isDone(job({ stage, status, completed_date }))).toBe(done);
});

it.each([
  ['Warden Training', ['training']],
  ['Emergency plan and training', ['training']],
  ['EVACUATION EXERCISE, after training', ['exercise']],
  ['Warden training and evacuation exercise', ['training', 'exercise']],
])('%s is %s', (text, kinds) => expect(kindsOf(text)).toEqual(kinds));

describe('trainingBySite', () => {
  const at = (jobs: SimproJob[], schedules: SimproSchedule[] = []) =>
    trainingBySite(jobs, schedules, '2024-11-30').get(10)!;

  it('takes the latest, due a year later', () => {
    const { trainings, met } = at([
      job({ id: 1, completed_date: '2023-05-01' }),
      job({ id: 2, completed_date: '2024-06-01' }),
    ]);
    expect(trainings[0]).toEqual({
      kind: 'training',
      lastDone: '2024-06-01',
      frequency: 'Annually',
      nextDue: '2025-06-01',
    });
    expect(met).toBe(true);
  });

  it('is met up to the day it is due, and not by an exercise alone', () => {
    expect(at([job({ completed_date: '2023-11-30' })]).met).toBe(true);
    expect(at([job({ completed_date: '2023-11-29' })]).met).toBe(false);
    expect(at([job({ description: 'Evacuation exercise' })]).met).toBe(false);
  });

  it('gives a planned visit its times, and nothing from the description', () => {
    const { visits } = at(
      [
        job({
          stage: 'Pending',
          completed_date: null,
          due_date: '2024-12-20',
          description: 'Warden training. Price $900. Call Pat.',
        }),
      ],
      [
        {
          job_id: 1,
          staff: { name: 'Lee Fox' },
          date: '2024-12-10',
          blocks: [
            { start: '08:00', end: '09:00' },
            { start: '09:00', end: '11:00' },
          ],
        },
      ]
    );
    expect(visits).toEqual([
      {
        jobNumber: 1,
        date: '2024-12-10',
        start: '08:00',
        end: '11:00',
        kind: 'Warden training',
        technician: 'Lee Fox',
        stage: 'Scheduled',
        dueDate: '2024-12-20',
        completedOn: null,
      },
    ]);
  });

  it('keeps a done visit with no schedule, without times', () => {
    expect(at([job({})]).visits[0]).toMatchObject({
      date: '2024-06-01',
      start: null,
      end: null,
      technician: 'Not recorded',
      stage: 'Complete',
    });
  });

  it('leaves out a job with no site, and a site with no training', () => {
    expect(trainingBySite([job({ site: null })], [], '2024-11-30').size).toBe(
      0
    );
  });
});
```

- [ ] **Step 2: Run them.** `npm exec -w web -- vitest run src/lib/simpro/map.test.ts` Expected: FAIL, no module.
- [ ] **Step 3: Implement.** Archived counts when the status matches `/completed|invoice|paid/i` and not `/declined/i`. `trainings` always has both kinds, training first; one never done has null dates. Visit kinds are "Warden training", "Evacuation exercise" or "Warden training and evacuation exercise". A completed visit's date is its completed date. Open jobs with no schedule are left out of visits. Newest visit first. A visit without times shows only its date.
- [ ] **Step 4: Run the whole suite.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(simpro): work out training from simpro jobs`

### Task 4: Load once, keep for an hour, and feed the site pages

**Files:**

- Create: `apps/web/src/lib/simpro/load.ts`, `apps/web/src/instrumentation.ts`, `apps/web/src/app/error.tsx`
- Modify: `apps/web/src/lib/data/sites.ts`, `apps/web/src/lib/data/site-detail.ts` (`contacts: Contact[] | null`, `documents: SiteDocument[] | null`; null means not available), `apps/web/package.json` (`"dev": "next dev -H localhost"`)
- Test: `apps/web/src/lib/simpro/load.test.ts`

**Interfaces:**

- Consumes: Tasks 2 and 3.
- Produces:
  - `type UatData = { sites: Site[]; training: Map<number, SiteTraining> }`
  - `loadUat(client, customerId: number, today: IsoDate): Promise<UatData>`
  - `keepFor<T>(ms: number, load: () => Promise<T>, now?: () => number): () => Promise<T>`
  - `uatData(): Promise<UatData> | null`, null when UAT mode is off
  - `getSites`, `getSite`, `getSiteDetail`, `getSiteDetails` keep their signatures

- [ ] **Step 1: Write the failing tests**

```ts
describe('keepFor', () => {
  it('loads once for callers that arrive together, and again after the time', async () => {
    let clock = 0;
    const load = vi.fn(async () => ++calls);
    let calls = 0;
    const get = keepFor(1000, load, () => clock);
    expect(await Promise.all([get(), get()])).toEqual([1, 1]);
    clock = 1001;
    expect(await get()).toBe(2);
  });

  it('does not keep a failure', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValue('ok');
    const get = keepFor(1000, load);
    await expect(get()).rejects.toThrow('down');
    expect(await get()).toBe('ok');
  });
});

describe('loadUat', () => {
  it('reads every page of the client’s sites and training jobs', async () => {
    const client = fakeClient({ sites: 250, jobs: 130 }); // 100 to a page
    const data = await loadUat(client, 42, '2024-11-30');
    expect(data.sites).toHaveLength(250);
    expect(client.calls('simprouat_search_sites')).toHaveLength(3);
    for (const c of client.calls('simprouat_search_jobs'))
      expect(c).toMatchObject({ customer_id: 42, description: 'Training' });
  });

  it('takes the training check from Simpro', async () => {
    const data = await loadUat(
      fakeClient({ sites: 1, jobs: 0 }),
      42,
      '2024-11-30'
    );
    expect(data.sites[0]!.checks!.training).toBe('missing');
  });
});
```

- [ ] **Step 2: Run them.** `npm exec -w web -- vitest run src/lib/simpro/load.test.ts` Expected: FAIL, no module.
- [ ] **Step 3: Implement `load.ts`.**
  - Sites: `customer_ids: [customerId]`. Pages of 100 until one is shorter.
  - Jobs: one search with stages Complete, Invoiced and Archived, `issued_from` two years before today; one with Pending and Progress. A search stops at 20 pages.
  - Schedules: three windows of at most 31 days, from 31 days before today to 62 after.
  - Diagram and manual checks are invented, from `seeded(site.id)`. Managers' names are empty here; Task 5 fills them.
  - Keep the result on `globalThis`, so a code change in development doesn't load it again.
- [ ] **Step 4: Switch `sites.ts`.** In UAT mode `getSites` returns `data.sites`. `getSiteDetail` starts from `buildSiteDetail(site, today)` for the invented parts, then replaces `compliance.trainings` and `visits` from Simpro and sets `contacts` and `documents` to null. A site with no training gets both kinds with null dates.
- [ ] **Step 5: Add the start-up load and the error page.** `register()` in `instrumentation.ts` starts `uatData()` in the background in the Node.js runtime and ignores a failure, which the first page will meet again. `error.tsx` says "We couldn't load this page" with Try again, and shows no details.
- [ ] **Step 6: Run the whole suite and types.** `npx turbo run typecheck test --filter=web` Expected: PASS once every reader of `contacts` and `documents` handles null with the words "Not available yet".
- [ ] **Step 7: Commit.** `feat(simpro): show sites and training from simpro uat`

### Task 5: Managers, notifications and reports agree with the sites

**Files:**

- Modify: `apps/web/src/lib/data/managers.ts`, `notifications.ts`, `reports.ts`, `apps/web/src/features/reports/export.ts`
- Create: `apps/web/src/features/reports/actions.ts`, `apps/web/src/lib/data/site-ids.ts`
- Test: `apps/web/src/lib/data/site-ids.test.ts`, existing tests of the three data files

**Interfaces:**

- Consumes: `getSites`, `getSiteDetails`.
- Produces: `moveToSites(ids: readonly number[], from: readonly number[], to: readonly number[]): number[]`, which swaps each sample site for the one in the same place in the real list, and `reportSites(ids: number[]): Promise<SiteDetail[]>`, a server action.

- [ ] **Step 1: Write the failing test**

```ts
it('puts sample records on the sites that exist', () => {
  expect(moveToSites([2, 3], [1, 2, 3], [10, 20, 30])).toEqual([20, 30]);
  expect(moveToSites([3], [1, 2, 3], [10, 20])).toEqual([]);
});
```

- [ ] **Step 2: Run it.** Expected: FAIL, no module.
- [ ] **Step 3: Implement.** In UAT mode the sample managers' and reports' site IDs go through `moveToSites`, each site's manager names come from those managers, and notifications come from `getSiteDetails`' scheduled visits. `getNotifications` builds each site once.
- [ ] **Step 4: Move the report's data to the server.** `loadReportSites` runs in the browser today, where there is no key, so it calls `reportSites`. The action keeps only IDs that are whole numbers and in `getSites()`.
- [ ] **Step 5: Run the whole suite.** Expected: PASS.
- [ ] **Step 6: Commit.** `feat(simpro): use simpro sites in managers, reports and notifications`

### Task 6: Say what is real, what is sample and what is read only

**Files:**

- Create: `apps/web/src/features/portal/data-mode.tsx`, `apps/web/src/features/portal/data-mode.test.tsx`
- Modify: `app/(portal)/layout.tsx`, `features/site/components/section.tsx` (a `sample` mark beside the title), the site pages, `features/documents/components/documents-view.tsx`, `features/managers/components/managers-view.tsx`, `DESIGN.md`

**Interfaces:**

- Produces: `DataModeProvider({ uat: boolean, children })`, `useUat(): boolean` (false without a provider), `DataBanner()`, `SampleMark()`, `ReadOnlyButton({ children: string })`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('shows nothing extra on invented data', () => {
  render(
    <DataModeProvider uat={false}>
      <DataBanner />
      <SampleMark />
    </DataModeProvider>
  );
  expect(document.body.textContent).toBe('');
});

it('says the source, the date and that it is read only', () => {
  vi.stubEnv('NEXT_PUBLIC_TEST_DATE', '2024-11-30');
  render(
    <DataModeProvider uat>
      <DataBanner />
    </DataModeProvider>
  );
  expect(screen.getByRole('note').textContent).toBe(
    'Test data from Simpro UAT, as at 30 Nov 2024. Read only. Parts marked Sample are made up, and so are the diagram and manual checks in each score.'
  );
});

it('disables a change to Simpro and says why', () => {
  render(
    <DataModeProvider uat>
      <ReadOnlyButton>Add contact</ReadOnlyButton>
    </DataModeProvider>
  );
  const button = screen.getByRole('button', { name: 'Add contact' });
  expect(button.getAttribute('aria-disabled')).toBe('true');
  expect(button.getAttribute('aria-describedby')).toBeTruthy();
  expect(screen.getByText('Read only: this comes from Simpro')).toBeDefined();
});

it('does not take a dropped or chosen file in UAT mode', async () => {
  render(<DataModeProvider uat>{documentsView()}</DataModeProvider>);
  expect(screen.queryByLabelText('Choose documents to upload')).toBeNull();
  fireEvent.drop(window, {
    dataTransfer: { files: [new File(['x'], 'a.pdf')], types: ['Files'] },
  });
  expect(screen.queryByText('a.pdf')).toBeNull();
});
```

- [ ] **Step 2: Run them.** Expected: FAIL, no module.
- [ ] **Step 3: Implement.** The buttons use `aria-disabled` with no click handler, so a keyboard or screen reader user can reach them and hear why. Sample marks go on Diagram & manual, Facility, Operating hours, Fire control, Equipment, Wardens, Tenants and the Managers page. Site contacts gets a disabled Add contact, site documents and company documents a disabled Upload, each above "Not available yet".
- [ ] **Step 4: Run the whole suite, lint and build.** `npx turbo run lint typecheck test build --filter=web` Expected: PASS, with no settings present.
- [ ] **Step 5: Commit.** `feat(portal): mark simpro, sample and read-only data`

### Task 7: Try it on UAT and write it down

**Files:**

- Create: `apps/web/.env.example` (names and comments, no values)
- Modify: `docs/user-stories.md`, `README.md`, `CLAUDE.md` (the stage exception and the settings)

- [ ] **Step 1: The project owner fills in `apps/web/.env.local`** from `.env.example` and restarts `npm run dev`.
- [ ] **Step 2: Check against UAT, counts only.** The number of sites equals UAT's count for the client. For 10 sites, the last training date equals the latest done job found by a separate search. Print matches, not values.
- [ ] **Step 3: Check nothing leaks.** Search the browser's page source and scripts for the key, the address, and a word from one job's description. Expected: none found. Run `npm run build` with the settings present, then search `.next` for one real site's name. Expected: none found.
- [ ] **Step 4: Open every page** at 375, 768 and 1440 wide. No screenshots saved.
- [ ] **Step 5: Turn the settings off** and see today's invented data again.
- [ ] **Step 6: Run everything.** `npm run precheck` Expected: PASS.
- [ ] **Step 7: Commit.** `docs: explain simpro uat test data`
