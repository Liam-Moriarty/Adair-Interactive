import { describe, expect, it } from 'vitest';
import { generateMockSites, mockSites } from './mock-sites';
import { getSite, getSites } from './sites';
import { CHECK_KEYS, type Site } from './types';

const missingCount = (site: Site) =>
  site.checks
    ? CHECK_KEYS.filter((key) => site.checks?.[key] === 'missing').length
    : null;

describe('mockSites', () => {
  it('has 222 sites with unique IDs', () => {
    expect(mockSites).toHaveLength(222);
    expect(new Set(mockSites.map((s) => s.id)).size).toBe(222);
  });

  it('matches the real portfolio proportions', () => {
    const counts = mockSites.map(missingCount);
    expect(counts.filter((c) => c === null)).toHaveLength(7);
    expect(counts.filter((c) => c === 0)).toHaveLength(46);
    expect(counts.filter((c) => c === 1)).toHaveLength(141);
    expect(counts.filter((c) => c === 2)).toHaveLength(24);
    expect(counts.filter((c) => c === 3)).toHaveLength(4);
  });

  it('has the real number of sites missing each check', () => {
    const missing = (key: (typeof CHECK_KEYS)[number]) =>
      mockSites.filter((s) => s.checks?.[key] === 'missing').length;
    expect(missing('diagram')).toBe(22);
    expect(missing('manual')).toBe(31);
    expect(missing('training')).toBe(148);
  });

  it('spreads sites over 37 suburbs, the largest with 23', () => {
    const bySuburb = new Map<string, number>();
    for (const s of mockSites) {
      bySuburb.set(s.address.suburb, (bySuburb.get(s.address.suburb) ?? 0) + 1);
    }
    expect(bySuburb.size).toBe(37);
    expect(Math.max(...bySuburb.values())).toBe(23);
  });

  it('gives most sites 2 to 15 managers out of 55 people', () => {
    const sizes = mockSites.map((s) => s.managers.length);
    expect(sizes.filter((n) => n === 0)).toHaveLength(3);
    expect(sizes.every((n) => n === 0 || (n >= 2 && n <= 15))).toBe(true);
    expect(new Set(mockSites.flatMap((s) => s.managers)).size).toBe(55);
  });

  it('includes the awkward values the page and the CSV must survive', () => {
    const names = mockSites.map((s) => s.name);
    expect(Math.max(...names.map((n) => n.length))).toBe(106);
    expect(names.some((n) => n.includes('&'))).toBe(true);
    expect(names.some((n) => n.includes("'"))).toBe(true);
    expect(names.some((n) => n.includes(','))).toBe(true);
    expect(names.some((n) => /^[=+\-@]/.test(n))).toBe(true);
    expect(mockSites.some((s) => s.address.street.includes('\n'))).toBe(true);
    expect(mockSites.filter((s) => s.address.postcode === '')).toHaveLength(9);
    expect(mockSites.filter((s) => s.address.country === '')).toHaveLength(8);
  });

  it('is the same on every load', () => {
    expect(generateMockSites()).toEqual(mockSites);
  });
});

describe('getSites and getSite', () => {
  it('returns every site, and one site by ID', async () => {
    const sites = await getSites();
    expect(sites).toHaveLength(222);
    const first = sites[0]!;
    expect(await getSite(first.id)).toEqual(first);
    expect(await getSite(-1)).toBeUndefined();
  });
});
