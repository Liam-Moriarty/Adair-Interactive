import { describe, expect, it } from 'vitest';
import { mockSites } from './mock-sites';
import { buildSiteDetail } from './site-detail';
import { getSiteDetail } from './sites';

const TODAY = new Date(2026, 11, 15);
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = iso(TODAY);
const details = mockSites.map((s) => buildSiteDetail(s, TODAY));

describe('buildSiteDetail', () => {
  it('gives a met diagram or manual a validity date in the future', () => {
    for (const d of details) {
      for (const kind of ['diagram', 'manual'] as const) {
        const doc = d.compliance.documents.find((x) => x.kind === kind);
        if (d.site.checks?.[kind] === 'met') {
          expect(doc && doc.validUntil >= today).toBe(true);
        } else if (d.site.checks?.[kind] === 'missing') {
          expect(!doc || doc.validUntil < today).toBe(true);
        }
      }
    }
  });

  it('gives met training a due date not yet passed, and missing training one passed or none', () => {
    for (const d of details) {
      const row = d.compliance.trainings.find((x) => x.kind === 'training');
      if (d.site.checks?.training === 'met') {
        expect(row?.nextDue && row.nextDue >= today).toBe(true);
      } else if (d.site.checks?.training === 'missing') {
        expect(!row?.nextDue || row.nextDue < today).toBe(true);
      }
    }
  });

  it('keeps building and people for a site with no compliance data', () => {
    const d = details.find((x) => x.site.checks === null)!;
    expect(d.compliance.documents).toEqual([]);
    expect(d.compliance.trainings).toEqual([]);
    expect(d.files).toEqual([]);
    expect(d.visits).toEqual([]);
    expect(d.tenants.length).toBeGreaterThan(0);
    expect(d.wardens.length).toBeGreaterThan(0);
  });

  it('puts wardens on a level of their tenancy, and leaders on none', () => {
    const leads = [
      'Chief Warden',
      'Deputy Chief Warden',
      'Communications Officer',
    ];
    for (const d of details)
      for (const w of d.wardens) {
        if (leads.includes(w.position))
          expect([w.tenancy, w.level]).toEqual([null, null]);
        else
          expect(
            d.tenants
              .find((t) => t.name === w.tenancy)!
              .floors.map((f) => f.level)
          ).toContain(w.level);
      }
  });

  it('keeps tenants on levels the building has', () => {
    for (const d of details)
      for (const f of d.tenants.flatMap((t) => t.floors))
        expect(Number(f.level.replace('Level ', ''))).toBeLessThanOrEqual(
          d.facility.levels
        );
  });

  it('only installs equipment from the known groups', async () => {
    const { EQUIPMENT_GROUPS } = await import('./site-detail');
    const known = new Set(EQUIPMENT_GROUPS.flatMap((g) => g.items));
    for (const d of details) {
      for (const item of d.equipment.installed)
        expect(known.has(item)).toBe(true);
    }
  });

  it('is the same for the same site on the same day', () => {
    const site = mockSites[10]!;
    expect(buildSiteDetail(site, TODAY)).toEqual(buildSiteDetail(site, TODAY));
  });
});

describe('getSiteDetail', () => {
  it('finds a site by ID, or nothing', async () => {
    const site = mockSites[0]!;
    expect((await getSiteDetail(site.id, TODAY))?.site.id).toBe(site.id);
    expect(await getSiteDetail(-1, TODAY)).toBeUndefined();
  });
});

describe('after review', () => {
  it('never ends a visit before it starts', () => {
    for (const d of details) {
      for (const v of d.visits) expect(v.start! < v.end!).toBe(true);
    }
  });

  it('never names a document with a date after today', () => {
    for (const d of details) {
      for (const doc of d.documents!) {
        const named = doc.name.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? '';
        expect(named <= today).toBe(true);
        expect(named).toBe(doc.date);
      }
    }
  });
});

describe('list keys', () => {
  const unique = (values: Array<string | number>) =>
    new Set(values).size === values.length;

  it('never repeats a key within one site', () => {
    const today = new Date(2026, 11, 15);
    for (const site of mockSites) {
      const d = buildSiteDetail(site, today);
      expect(unique(d.files.map((f) => f.fileName))).toBe(true);
      expect(unique(d.documents!.map((f) => f.name))).toBe(true);
      expect(unique(d.visits.map((v) => v.jobNumber))).toBe(true);
    }
  });
});
