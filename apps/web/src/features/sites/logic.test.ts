import { describe, expect, it } from 'vitest';
import { mockSites } from '@/lib/data/mock-sites';
import type { Site } from '@/lib/data/types';
import {
  checksMet,
  filterSites,
  groupBySuburb,
  inView,
  matchesSearch,
  missingCounts,
  siteState,
  sortSites,
  stateCounts,
  withData,
} from './logic';

const site = (overrides: Partial<Site> = {}): Site => ({
  id: 10482,
  name: 'Northgate Distribution Centre, Warehouse 4',
  address: {
    street: 'Ironbark Way',
    suburb: 'Erskine Park',
    state: 'NSW',
    postcode: '2759',
    country: 'Australia',
  },
  checks: { diagram: 'met', manual: 'met', training: 'met' },
  managers: [],
  ...overrides,
});
const missingTraining = site({
  id: 9731,
  checks: { diagram: 'met', manual: 'met', training: 'missing' },
});
const noData = site({ id: 11064, checks: null });

describe('siteState and checksMet', () => {
  it('is complete only when all three checks are met', () => {
    expect(siteState(site())).toBe('complete');
    expect(siteState(missingTraining)).toBe('incomplete');
    expect(siteState(noData)).toBe('no-data');
  });

  it('counts met checks, or null without data', () => {
    expect(checksMet(site())).toBe(3);
    expect(checksMet(missingTraining)).toBe(2);
    expect(checksMet(noData)).toBeNull();
  });
});

describe('matchesSearch', () => {
  it('matches part of the name, ignoring case and extra spaces', () => {
    expect(matchesSearch(site(), 'northgate')).toBe(true);
    expect(matchesSearch(site(), '  NORTHGATE   distribution ')).toBe(true);
    expect(matchesSearch(site(), 'harbour')).toBe(false);
  });

  it('matches part of the site ID', () => {
    expect(matchesSearch(site(), '1048')).toBe(true);
    expect(matchesSearch(site(), '9999')).toBe(false);
  });

  it('matches everything when the query is blank', () => {
    expect(matchesSearch(site(), '   ')).toBe(true);
  });
});

describe('inView', () => {
  it('sorts sites into the state views', () => {
    expect(inView(site(), 'complete')).toBe(true);
    expect(inView(missingTraining, 'incomplete')).toBe(true);
    expect(inView(noData, 'no-data')).toBe(true);
    expect(inView(noData, 'incomplete')).toBe(false);
    expect(inView(noData, 'all')).toBe(true);
  });

  it('sorts sites into the missing-check views', () => {
    expect(inView(missingTraining, 'missing-training')).toBe(true);
    expect(inView(missingTraining, 'missing-diagram')).toBe(false);
    expect(inView(noData, 'missing-training')).toBe(false);
  });
});

describe('counts on the sample portfolio', () => {
  it('counts sites by state', () => {
    expect(stateCounts(mockSites)).toEqual({
      all: 222,
      incomplete: 169,
      complete: 46,
      'no-data': 7,
    });
  });

  it('counts sites missing each check, and sites with data', () => {
    expect(missingCounts(mockSites)).toEqual({
      diagram: 22,
      manual: 31,
      training: 148,
    });
    expect(withData(mockSites)).toBe(215);
  });

  it('filters by view and search together', () => {
    const result = filterSites(mockSites, 'missing-training', '');
    expect(result).toHaveLength(148);
    expect(filterSites(mockSites, 'complete', 'zzz no such site')).toEqual([]);
  });
});

describe('sortSites and groupBySuburb', () => {
  const a = site({
    id: 1,
    name: 'Zeta Park',
    address: { ...site().address, suburb: 'Albion Park' },
  });
  const b = site({
    id: 2,
    name: 'Alpha Park',
    address: { ...site().address, suburb: 'Albion Park' },
  });
  const c = site({
    id: 3,
    name: 'Beta Park',
    address: { ...site().address, suburb: 'Alexandria' },
    checks: missingTraining.checks,
  });

  it('orders by suburb, then by name', () => {
    expect(sortSites([c, a, b]).map((s) => s.id)).toEqual([2, 1, 3]);
  });

  it('groups by suburb with how many need work', () => {
    expect(groupBySuburb([c, a, b])).toEqual([
      { suburb: 'Albion Park', sites: [b, a], needsWork: 0 },
      { suburb: 'Alexandria', sites: [c], needsWork: 1 },
    ]);
  });
});
