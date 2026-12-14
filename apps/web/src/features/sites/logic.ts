import { CHECK_KEYS, type CheckKey, type Site } from '@/lib/data/types';

export type SiteState = 'complete' | 'incomplete' | 'no-data';

export type View =
  | 'all'
  | 'incomplete'
  | 'complete'
  | 'no-data'
  | 'missing-diagram'
  | 'missing-manual'
  | 'missing-training';

export const VIEWS: readonly View[] = [
  'all',
  'incomplete',
  'complete',
  'no-data',
  'missing-diagram',
  'missing-manual',
  'missing-training',
];

export const missingView = (key: CheckKey): View => `missing-${key}`;

export function siteState(site: Site): SiteState {
  if (!site.checks) return 'no-data';
  return checksMet(site) === CHECK_KEYS.length ? 'complete' : 'incomplete';
}

export function checksMet(site: Site): number | null {
  const { checks } = site;
  if (!checks) return null;
  return CHECK_KEYS.filter((key) => checks[key] === 'met').length;
}

const normalise = (text: string) =>
  text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-AU');

export function matchesSearch(site: Site, query: string): boolean {
  const q = normalise(query);
  if (!q) return true;
  return normalise(site.name).includes(q) || String(site.id).includes(q);
}

export function inView(site: Site, view: View): boolean {
  switch (view) {
    case 'all':
      return true;
    case 'incomplete':
    case 'complete':
    case 'no-data':
      return siteState(site) === view;
    case 'missing-diagram':
      return site.checks?.diagram === 'missing';
    case 'missing-manual':
      return site.checks?.manual === 'missing';
    case 'missing-training':
      return site.checks?.training === 'missing';
  }
}

export function filterSites(
  sites: readonly Site[],
  view: View,
  query: string
): Site[] {
  return sortSites(
    sites.filter((s) => inView(s, view) && matchesSearch(s, query))
  );
}

export function stateCounts(
  sites: readonly Site[]
): Record<SiteState | 'all', number> {
  const counts = {
    all: sites.length,
    incomplete: 0,
    complete: 0,
    'no-data': 0,
  };
  for (const s of sites) counts[siteState(s)] += 1;
  return counts;
}

export function missingCounts(
  sites: readonly Site[]
): Record<CheckKey, number> {
  const counts = { diagram: 0, manual: 0, training: 0 };
  for (const s of sites) {
    for (const key of CHECK_KEYS) {
      if (s.checks?.[key] === 'missing') counts[key] += 1;
    }
  }
  return counts;
}

export function withData(sites: readonly Site[]): number {
  return sites.filter((s) => s.checks !== null).length;
}

const collator = new Intl.Collator('en-AU', { sensitivity: 'base' });

export function sortSites(sites: readonly Site[]): Site[] {
  return [...sites].sort(
    (a, b) =>
      collator.compare(a.address.suburb, b.address.suburb) ||
      collator.compare(a.name, b.name)
  );
}

export type SuburbGroup = { suburb: string; sites: Site[]; needsWork: number };

export function groupBySuburb(sites: readonly Site[]): SuburbGroup[] {
  const groups: SuburbGroup[] = [];
  for (const s of sortSites(sites)) {
    let group = groups.at(-1);
    if (group?.suburb !== s.address.suburb) {
      group = { suburb: s.address.suburb, sites: [], needsWork: 0 };
      groups.push(group);
    }
    group.sites.push(s);
    if (siteState(s) === 'incomplete') group.needsWork += 1;
  }
  return groups;
}
