import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UatData } from '@/lib/simpro/load';
import { getNotifications } from './notifications';
import { getSiteDetail, getSites } from './sites';

const uat = vi.hoisted(() => ({ data: null as Promise<UatData> | null }));
vi.mock('@/lib/simpro/load', () => ({ uatData: () => uat.data }));

const TODAY = new Date(2024, 10, 30);
const address = {
  street: '1 Test St',
  suburb: 'Testville',
  state: 'NSW',
  postcode: '2000',
  country: 'Australia',
};
const site = (id: number) => ({
  id,
  name: `Site ${id}`,
  address,
  checks: {
    diagram: 'met' as const,
    manual: 'missing' as const,
    training: 'missing' as const,
  },
  managers: [],
});
const visit = {
  jobNumber: 5,
  date: '2024-12-10',
  start: null,
  end: null,
  kind: 'Warden training',
  technician: 'Lee Fox',
  stage: 'Scheduled' as const,
  dueDate: '2024-12-20',
  completedOn: null,
};

describe('sites from Simpro', () => {
  beforeEach(() => {
    uat.data = Promise.resolve({
      sites: [site(1), site(2)],
      training: new Map([[1, { trainings: [], visits: [visit], met: false }]]),
    });
  });

  it('shows its visits, and says what cannot be read yet', async () => {
    const detail = (await getSiteDetail(1, TODAY))!;
    expect(detail.visits).toEqual([visit]);
    expect([detail.contacts, detail.documents]).toEqual([null, null]);
    // The invented half is still there.
    expect(detail.tenants.length).toBeGreaterThan(0);
  });

  it('never invents training for a site that has none', async () => {
    const detail = (await getSiteDetail(2, TODAY))!;
    expect(detail.visits).toEqual([]);
    expect(detail.compliance.trainings.map((t) => t.lastDone)).toEqual([
      null,
      null,
    ]);
  });

  it('only knows the sites Simpro gave', async () => {
    expect((await getSites()).map((s) => s.id)).toEqual([1, 2]);
    expect(await getSiteDetail(8409, TODAY)).toBeUndefined();
  });

  it('puts its planned visits in the bell', async () => {
    expect(await getNotifications(TODAY)).toEqual([
      {
        id: '1-5',
        kind: 'Warden training',
        date: '2024-12-10',
        siteId: 1,
        siteName: 'Site 1',
      },
    ]);
  });

  it('passes on a failure, rather than showing invented sites', async () => {
    uat.data = Promise.reject(new Error('down'));
    await expect(getSites()).rejects.toThrow('down');
  });
});
