import { CHECK_KEYS, type Site } from '@/lib/data/types';
import { toCsv } from '@/lib/csv';
import { checksMet, siteState } from './logic';

// The first seven keep the current portal's names so existing spreadsheets
// still work; "Description" is the site's name.
export const CSV_COLUMNS: readonly string[] = [
  'ID',
  'Description',
  'Address',
  'City',
  'State',
  'Postal Code',
  'Country',
  'Evacuation diagram',
  'Emergency manual',
  'Training',
  'Checks met',
  'Compliance',
];

const STATE_WORDS = {
  complete: 'Complete',
  incomplete: 'Incomplete',
  'no-data': 'No data',
} as const;

function row(site: Site): string[] {
  const { checks } = site;
  return [
    String(site.id),
    site.name,
    site.address.street,
    site.address.suburb,
    site.address.state,
    site.address.postcode,
    site.address.country,
    ...CHECK_KEYS.map((key) =>
      checks ? (checks[key] === 'met' ? 'Met' : 'Missing') : 'No data'
    ),
    String(checksMet(site) ?? ''),
    STATE_WORDS[siteState(site)],
  ];
}

export function sitesToCsv(sites: readonly Site[]): string {
  return toCsv([CSV_COLUMNS, ...sites.map(row)]);
}

export function csvFileName(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `adair-sites-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.csv`;
}
