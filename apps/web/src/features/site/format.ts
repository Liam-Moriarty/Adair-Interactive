import type {
  ComplianceDocument,
  ComplianceTraining,
  IsoDate,
  SiteDocument,
  Visit,
} from '@/lib/data/site-detail';
import { toIso, todayInSydney } from '@/lib/data/site-detail';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** "05 Sep 2029": day, short month, year. */
export function formatDate(iso: IsoDate): string {
  const [y, m, d] = iso.split('-');
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

/** Today in Sydney as YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): IsoDate {
  return toIso(todayInSydney(now));
}

export function describeDocument(
  doc: ComplianceDocument | undefined,
  kind: 'diagram' | 'manual',
  today: IsoDate
): string {
  if (!doc) return `No ${kind} on record`;
  // ISO dates compare correctly as strings; a file valid until today counts.
  return doc.validUntil >= today
    ? `Valid until ${formatDate(doc.validUntil)}`
    : `Expired ${formatDate(doc.validUntil)}`;
}

export function describeTraining(
  row: ComplianceTraining | undefined,
  kind: 'training' | 'exercise'
): string {
  if (!row?.lastDone) return `No ${kind} on record`;
  const next = row.nextDue ? ` · next due ${formatDate(row.nextDue)}` : '';
  return `Last done ${formatDate(row.lastDone)}${next}`;
}

/** Newest year first, so "2025" and "Training records 2025" come before 2024. */
const folderYear = (folder: string) => Number(folder.match(/\d{4}/)?.[0] ?? 0);

export const formatSize = (kb: number) =>
  kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

export function groupDocuments(
  docs: readonly SiteDocument[]
): { folder: string; files: SiteDocument[] }[] {
  const groups = new Map<string, SiteDocument[]>();
  for (const doc of docs) {
    groups.set(doc.folder, [...(groups.get(doc.folder) ?? []), doc]);
  }
  return [...groups]
    .map(([folder, files]) => ({
      folder,
      files: files.sort((a, b) => b.date.localeCompare(a.date)),
    }))
    .sort(
      (a, b) =>
        folderYear(b.folder) - folderYear(a.folder) ||
        a.folder.localeCompare(b.folder)
    );
}

export function nextVisit(
  visits: readonly Visit[],
  today: IsoDate
): Visit | undefined {
  return [...visits]
    .filter((v) => v.stage !== 'Complete' && v.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}
