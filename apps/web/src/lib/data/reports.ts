import { mockSites } from './mock-sites';
import { fromSampleSites } from './site-ids';
import type { IsoDate } from './site-detail';

export type ReportType =
  | 'site-managers'
  | 'wardens'
  | 'tenants'
  | 'training'
  | 'compliance'
  | 'upcoming';

/** The current portal's six report types, by its names and in its order. */
export const REPORT_TYPES: ReadonlyArray<{
  key: ReportType;
  name: string;
  lists: string;
}> = [
  {
    key: 'site-managers',
    name: 'Site Manager Report',
    lists: 'The managers of each site, with phone and email.',
  },
  {
    key: 'wardens',
    name: 'Warden List',
    lists: 'The wardens of each site, with their training.',
  },
  {
    key: 'tenants',
    name: 'Tenant List',
    lists: 'The tenants of each site and who to contact.',
  },
  {
    key: 'training',
    name: 'Training Dates',
    lists: 'The last and next training and exercise at each site.',
  },
  {
    key: 'compliance',
    name: 'Compliance Report',
    lists: 'Which checks each site meets.',
  },
  {
    key: 'upcoming',
    name: 'Upcoming Compliance Report',
    lists: 'What is overdue or runs out in the next 90 days.',
  },
];

/** What was asked for. The contents are worked out when it is opened. */
export type Report = {
  id: number;
  title: string;
  types: ReportType[];
  siteIds: number[];
  createdOn: IsoDate;
};

const ALL = REPORT_TYPES.map((t) => t.key);

const sitesFrom = (start: number, count: number) =>
  mockSites.slice(start, start + count).map((s) => s.id);

const SAMPLES: ReadonlyArray<Omit<Report, 'id'>> = [
  {
    title: 'Upcoming compliance, all sites',
    types: ['upcoming'],
    siteIds: sitesFrom(0, mockSites.length),
    createdOn: '2026-12-01',
  },
  {
    title: 'Warden List, Nov 2026',
    types: ['wardens'],
    siteIds: sitesFrom(0, 30),
    createdOn: '2026-11-17',
  },
  {
    title: 'Training dates for the board',
    types: ['training'],
    siteIds: sitesFrom(20, 45),
    createdOn: '2026-10-06',
  },
  {
    title: 'Site managers and tenants',
    types: ['site-managers', 'tenants'],
    siteIds: sitesFrom(60, 12),
    createdOn: '2026-08-18',
  },
  {
    title: 'Quarterly compliance',
    types: ['compliance', 'upcoming'],
    siteIds: sitesFrom(0, 90),
    createdOn: '2026-07-08',
  },
  {
    title: 'Everything for one site',
    types: ALL,
    siteIds: sitesFrom(3, 1),
    createdOn: '2026-05-20',
  },
  {
    title: 'Quarterly compliance',
    types: ['compliance', 'upcoming'],
    siteIds: sitesFrom(0, 90),
    createdOn: '2026-04-07',
  },
  {
    title: 'Compliance Report, Jun 2025',
    types: ['compliance'],
    siteIds: sitesFrom(100, 24),
    createdOn: '2025-06-26',
  },
];

// The only way the app reads reports. Swap the body for an API or database
// call later; callers keep the same signature.
/** siteIds: the sites to put these sample reports on, when the app isn't
 * using the sample sites. */
export async function getReports(
  siteIds?: readonly number[]
): Promise<Report[]> {
  return SAMPLES.map((r, i) => ({
    ...structuredClone(r),
    siteIds: fromSampleSites(r.siteIds, siteIds),
    id: SAMPLES.length - i,
  }));
}
