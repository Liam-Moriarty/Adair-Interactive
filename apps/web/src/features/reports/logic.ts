import { REPORT_TYPES, type Report, type ReportType } from '@/lib/data/reports';
import {
  parseIso,
  toIso,
  type IsoDate,
  type SiteDetail,
} from '@/lib/data/site-detail';
import type { Manager } from '@/lib/data/types';
import { toCsv } from '@/lib/csv';
import { fullName } from '@/features/managers/logic';
import { checkLines } from '@/features/site/components/check-list';
import { contactName, levelsOf } from '@/features/site/tenants';
import { formatDate } from '@/features/site/format';

/** Newest first; on the same day, the last made first. */
export function filterReports(
  reports: readonly Report[],
  query: string
): Report[] {
  const q = query.trim().toLocaleLowerCase('en-AU');
  return reports
    .filter((r) => r.title.toLocaleLowerCase('en-AU').includes(q))
    .sort((a, b) => b.createdOn.localeCompare(a.createdOn) || b.id - a.id);
}

/** The chosen types' names, in the fixed order. */
export const typeNames = (types: readonly ReportType[]): string[] =>
  REPORT_TYPES.filter((t) => types.includes(t.key)).map((t) => t.name);

export function suggestTitle(
  types: readonly ReportType[],
  today: IsoDate
): string {
  const names = typeNames(types);
  if (!names.length) return '';
  const what = names.length > 2 ? 'Site report' : names.join(' and ');
  return `${what}, ${formatDate(today).slice(3)}`;
}

export type ReportDraft = Pick<Report, 'title' | 'types' | 'siteIds'>;

export function validateReport(
  draft: ReportDraft
): Partial<Record<keyof ReportDraft, string>> {
  const errors: Partial<Record<keyof ReportDraft, string>> = {};
  if (!draft.title.trim()) errors.title = 'Enter a title.';
  if (!draft.types.length) errors.types = 'Choose at least one report.';
  if (!draft.siteIds.length) errors.siteIds = 'Choose at least one site.';
  return errors;
}

export type ReportRow = {
  siteId: number;
  site: string;
  /** Null when the site has nothing to list in this section. */
  cells: string[] | null;
  sortBy?: IsoDate;
};

export type ReportSection = {
  type: ReportType;
  name: string;
  head: string[];
  /** Said for a site with nothing to list, or for an empty section. */
  none: string;
  /** True when a site has several rows, so its name heads them. */
  bySite: boolean;
  rows: ReportRow[];
};

const UPCOMING_DAYS = 90;

const date = (iso: IsoDate | null | undefined) =>
  iso ? formatDate(iso) : 'None on record';

const WORDS = { met: 'Met', missing: 'Missing' } as const;

type Build = Pick<ReportSection, 'head' | 'none' | 'bySite'> & {
  rows: (detail: SiteDetail) => Omit<ReportRow, 'siteId' | 'site'>[];
};

function builders(
  managers: readonly Manager[],
  today: IsoDate
): Record<ReportType, Build> {
  const limit = parseIso(today);
  limit.setDate(limit.getDate() + UPCOMING_DAYS);
  const until = toIso(limit);

  return {
    'site-managers': {
      head: ['Name', 'Phone', 'Email'],
      none: 'No managers assigned.',
      bySite: true,
      rows: ({ site }) =>
        managers
          .filter((m) => m.removedOn === null && m.siteIds.includes(site.id))
          .map((m) => ({ cells: [fullName(m), m.phone ?? '', m.email] })),
    },
    wardens: {
      head: ['Position', 'Name', 'Level', 'Phone', 'Email', 'Training', 'Date'],
      none: 'No wardens recorded.',
      bySite: true,
      rows: ({ wardens }) =>
        wardens.map((w) => ({
          cells: [
            w.position,
            w.name,
            w.level ?? '',
            w.phone ?? '',
            w.email ?? '',
            w.trainingLevel ?? '',
            w.trainedOn ? formatDate(w.trainedOn) : '',
          ],
        })),
    },
    tenants: {
      head: ['Tenant', 'Level or unit', 'Contact', 'Phone', 'Email'],
      none: 'No tenants recorded.',
      bySite: true,
      rows: ({ tenants }) =>
        tenants.map((t) => ({
          cells: [
            t.name,
            levelsOf(t).join(', '),
            contactName(t),
            t.phone ?? '',
            t.email,
          ],
        })),
    },
    training: {
      head: [
        'Last training',
        'Next training',
        'Last exercise',
        'Next exercise',
      ],
      none: 'No training recorded.',
      bySite: false,
      rows: ({ compliance }) => {
        const row = (kind: 'training' | 'exercise') =>
          compliance.trainings.find((t) => t.kind === kind);
        return [
          {
            cells: [
              date(row('training')?.lastDone),
              date(row('training')?.nextDue),
              date(row('exercise')?.lastDone),
              date(row('exercise')?.nextDue),
            ],
          },
        ];
      },
    },
    compliance: {
      head: ['Evacuation diagram', 'Emergency manual', 'Training', 'Exercise'],
      none: 'No data.',
      bySite: false,
      rows: (detail) => [
        {
          cells: checkLines(detail, today).map((l) =>
            l.status ? WORDS[l.status] : 'No data'
          ),
        },
      ],
    },
    upcoming: {
      head: ['Item', 'Date', 'Status'],
      none: `Nothing is overdue or runs out in the next ${UPCOMING_DAYS} days.`,
      bySite: false,
      rows: ({ compliance }) =>
        [
          ...compliance.documents.map((d) => ({
            item:
              d.kind === 'diagram' ? 'Evacuation diagram' : 'Emergency manual',
            due: d.validUntil as IsoDate | null,
          })),
          ...compliance.trainings.map((t) => ({
            item: t.kind === 'training' ? 'Training' : 'Exercise',
            due: t.nextDue,
          })),
        ].flatMap(({ item, due }) =>
          due && due <= until
            ? [
                {
                  sortBy: due,
                  cells: [
                    item,
                    formatDate(due),
                    due < today ? 'Overdue' : 'Due soon',
                  ],
                },
              ]
            : []
        ),
    },
  };
}

/** A report's contents, from the same data as the site and manager pages. */
export function buildSections(
  types: readonly ReportType[],
  details: readonly SiteDetail[],
  managers: readonly Manager[],
  today: IsoDate
): ReportSection[] {
  const build = builders(managers, today);
  const sites = [...details].sort((a, b) =>
    a.site.name.localeCompare(b.site.name, 'en-AU')
  );
  return REPORT_TYPES.filter((t) => types.includes(t.key)).map((t) => {
    const { rows: rowsOf, ...section } = build[t.key];
    const rows = sites.flatMap((detail): ReportRow[] => {
      const site = { siteId: detail.site.id, site: detail.site.name };
      const found = rowsOf(detail).map((r) => ({ ...site, ...r }));
      // Upcoming lists only what is due; the others show every site.
      if (found.length || t.key === 'upcoming') return found;
      return [{ ...site, cells: null }];
    });
    if (t.key === 'upcoming')
      rows.sort((a, b) => a.sortBy!.localeCompare(b.sortBy!));
    return { type: t.key, name: t.name, ...section, rows };
  });
}

/** One file. Sections have different columns, so each starts with its own
 * headings after a blank line. */
export function reportCsv(sections: readonly ReportSection[]): string {
  return toCsv(
    sections.flatMap((s, i) => [
      ...(i ? [[]] : []),
      ['Report', 'Site', ...s.head],
      ...(s.rows.length
        ? s.rows.map((r) => [s.name, r.site, ...(r.cells ?? [s.none])])
        : [[s.name, '', s.none]]),
    ])
  );
}

export function reportFileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug || 'report'}.csv`;
}
