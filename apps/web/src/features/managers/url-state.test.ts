import { describe, expect, it } from 'vitest';
import { managersUrlSearch, parseManagersUrl } from './url-state';

describe('managers address state', () => {
  it('round-trips view, search and the chosen manager', () => {
    const state = { view: 'login-off' as const, q: 'jane', manager: 512 };
    expect(
      parseManagersUrl(new URLSearchParams(managersUrlSearch(state)))
    ).toEqual(state);
  });

  it('falls back to the defaults for bad values', () => {
    expect(
      parseManagersUrl(new URLSearchParams('view=nope&manager=08'))
    ).toEqual({ view: 'all', q: '', manager: null });
    expect(managersUrlSearch({ view: 'all', q: '', manager: null })).toBe('');
  });
});
