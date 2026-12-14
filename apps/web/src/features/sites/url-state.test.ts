import { describe, expect, it } from 'vitest';
import { parseSitesUrl, sitesUrlSearch } from './url-state';

const parse = (query: string) => parseSitesUrl(new URLSearchParams(query));

describe('parseSitesUrl', () => {
  it('uses the defaults for an empty address', () => {
    expect(parse('')).toEqual({ view: 'all', q: '', site: null });
  });

  it('reads a view, a search and a site', () => {
    expect(parse('view=missing-training&q=park&site=10388')).toEqual({
      view: 'missing-training',
      q: 'park',
      site: 10388,
    });
  });

  it('falls back on values it does not know', () => {
    expect(parse('view=urgent&site=abc')).toEqual({
      view: 'all',
      q: '',
      site: null,
    });
    expect(parse('site=12.5').site).toBeNull();
  });
});

describe('sitesUrlSearch', () => {
  it('leaves out the defaults', () => {
    expect(sitesUrlSearch({ view: 'all', q: '', site: null })).toBe('');
  });

  it('round-trips through the parser', () => {
    const state = { view: 'complete' as const, q: 'cold & co', site: 9731 };
    expect(parse(sitesUrlSearch(state).slice(1))).toEqual(state);
  });
});
