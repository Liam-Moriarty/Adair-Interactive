import { describe, expect, it } from 'vitest';
import { mockManagers } from '@/lib/data/mock-managers';
import { getReports, REPORT_TYPES } from '@/lib/data/reports';
import { getSiteDetails } from '@/lib/data/sites';
import { mockSites } from '@/lib/data/mock-sites';
import {
  buildSections,
  filterReports,
  reportCsv,
  suggestTitle,
  validateReport,
} from './logic';

const TODAY = '2026-12-16';
const day = new Date(2026, 11, 16);
const ids = mockSites.slice(0, 40).map((s) => s.id);
const ALL = REPORT_TYPES.map((t) => t.key);
const sections = async (types = ALL) =>
  buildSections(types, await getSiteDetails(ids, day), mockManagers, TODAY);

describe('sample reports', () => {
  it('have real sites, at least one type, and no date to come', async () => {
    const known = new Set(mockSites.map((s) => s.id));
    const reports = await getReports();
    expect(new Set(reports.map((r) => r.id)).size).toBe(reports.length);
    for (const r of reports) {
      expect(r.types.length).toBeGreaterThan(0);
      expect(r.siteIds.length).toBeGreaterThan(0);
      expect(r.siteIds.every((id) => known.has(id))).toBe(true);
      expect(r.createdOn <= TODAY).toBe(true);
    }
  });
});

describe('filterReports', () => {
  const report = (id: number, title: string, createdOn: string) => ({
    id,
    title,
    createdOn,
    types: ALL,
    siteIds: ids,
  });

  it('puts the newest first and matches part of the title', () => {
    const list = [
      report(1, 'Wardens', '2026-01-01'),
      report(2, 'Tenants', '2026-03-01'),
      report(3, 'All wardens', '2026-03-01'),
    ];
    expect(filterReports(list, '').map((r) => r.id)).toEqual([3, 2, 1]);
    expect(filterReports(list, ' WARDEN ').map((r) => r.id)).toEqual([3, 1]);
  });
});

describe('suggestTitle', () => {
  it('follows the types chosen', () => {
    expect(suggestTitle([], TODAY)).toBe('');
    expect(suggestTitle(['wardens'], TODAY)).toBe('Warden List, Dec 2026');
    expect(suggestTitle(['tenants', 'wardens'], TODAY)).toBe(
      'Warden List and Tenant List, Dec 2026'
    );
    expect(suggestTitle(ALL, TODAY)).toBe('Site report, Dec 2026');
  });
});

describe('validateReport', () => {
  it('needs a type, a site and a title', () => {
    expect(
      Object.keys(validateReport({ title: ' ', types: [], siteIds: [] }))
    ).toEqual(['types', 'siteIds', 'title']);
    expect(
      validateReport({ title: 'A', types: ['wardens'], siteIds: [1] })
    ).toEqual({});
  });
});

describe('buildSections', () => {
  it('gives one section per type, always in the same order', async () => {
    const made = await sections(['tenants', 'site-managers']);
    expect(made.map((s) => s.type)).toEqual(['site-managers', 'tenants']);
  });

  it('lists every chosen site in each section but Upcoming', async () => {
    for (const s of await sections()) {
      if (s.type === 'upcoming') continue;
      expect(new Set(s.rows.map((r) => r.siteId)).size).toBe(ids.length);
    }
  });

  it('shows the managers a site has on the Managers page', async () => {
    const [made] = await sections(['site-managers']);
    const site = mockSites.find(
      (s) => ids.includes(s.id) && s.managers.length
    )!;
    const names = made!.rows
      .filter((r) => r.siteId === site.id)
      .map((r) => r.cells![0]);
    expect([...names].sort()).toEqual([...site.managers].sort());
  });

  it('leaves out a manager who was removed', async () => {
    const gone = mockManagers[0]!;
    const made = buildSections(
      ['site-managers'],
      await getSiteDetails(gone.siteIds.slice(0, 1), day),
      mockManagers.map((m) =>
        m.id === gone.id ? { ...m, removedOn: TODAY } : m
      ),
      TODAY
    );
    const names = made[0]!.rows.map((r) => r.cells?.[0]);
    expect(names).not.toContain(`${gone.firstName} ${gone.lastName}`);
  });

  it('gives compliance the same checks as the Sites page', async () => {
    const [made] = await sections(['compliance']);
    for (const row of made!.rows) {
      const { checks } = mockSites.find((s) => s.id === row.siteId)!;
      const word = { met: 'Met', missing: 'Missing' };
      expect(row.cells!.slice(0, 3)).toEqual(
        checks
          ? [word[checks.diagram], word[checks.manual], word[checks.training]]
          : ['No data', 'No data', 'No data']
      );
    }
  });

  it('looks 90 days ahead, soonest first, with what is overdue', async () => {
    const [made] = await sections(['upcoming']);
    const due = made!.rows.map((r) => r.sortBy!);
    expect(due.length).toBeGreaterThan(0);
    expect(due).toEqual([...due].sort());
    expect(due.at(-1)! <= '2027-03-16').toBe(true);
    for (const r of made!.rows)
      expect(r.cells!.at(-1)).toBe(r.sortBy! < TODAY ? 'Overdue' : 'Due soon');
  });
});

describe('reportCsv', () => {
  it('starts every row with the report and the site, and is safe to open', () => {
    const csv = reportCsv([
      {
        type: 'wardens',
        name: 'Warden List',
        head: ['Position', 'Name'],
        none: 'No wardens recorded.',
        bySite: true,
        rows: [
          { siteId: 1, site: 'Alpha, Unit 2', cells: ['Chief Warden', '=Ann'] },
          { siteId: 2, site: 'Beta', cells: null },
        ],
      },
    ]);
    expect(csv).toBe(
      '\uFEFFReport,Site,Position,Name\r\n' +
        'Warden List,"Alpha, Unit 2",Chief Warden,\'=Ann\r\n' +
        'Warden List,Beta,No wardens recorded.\r\n'
    );
  });
});
