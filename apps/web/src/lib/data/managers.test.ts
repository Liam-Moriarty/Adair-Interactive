import { describe, expect, it } from 'vitest';
import { mockSites } from './mock-sites';
import { generateMockManagers, mockManagers } from './mock-managers';
import { getManagers } from './managers';
import { PERMISSION_AREAS, PERMISSIONS, PRESETS } from './permissions';

describe('permissions', () => {
  it('has 43 permissions in 14 areas with unique keys', () => {
    expect(PERMISSIONS).toHaveLength(43);
    expect(new Set(PERMISSIONS.map((p) => p.key)).size).toBe(43);
    expect(PERMISSION_AREAS).toHaveLength(14);
    expect(new Set(PERMISSIONS.map((p) => p.area))).toEqual(
      new Set(PERMISSION_AREAS)
    );
  });

  it('keeps View Manager List out of the view-only preset', () => {
    expect(PRESETS['view-only']).not.toContain('managers-view-list');
    expect(PRESETS.everything).toHaveLength(43);
  });
});

describe('sample managers', () => {
  const names = [...new Set(mockSites.flatMap((s) => s.managers))];

  it('builds one manager per distinct name on the sample sites', () => {
    expect(mockManagers).toHaveLength(names.length);
    expect(
      new Set(mockManagers.map((m) => `${m.firstName} ${m.lastName}`))
    ).toEqual(new Set(names));
  });

  it('gives each manager exactly the sites that list them', () => {
    for (const m of mockManagers) {
      const expected = mockSites
        .filter((s) => s.managers.includes(`${m.firstName} ${m.lastName}`))
        .map((s) => s.id);
      expect([...m.siteIds].sort()).toEqual(expected.sort());
    }
  });

  it('keeps usernames and emails unique', () => {
    const lower = (v: string[]) => new Set(v.map((x) => x.toLowerCase())).size;
    expect(lower(mockManagers.map((m) => m.username))).toBe(
      mockManagers.length
    );
    expect(lower(mockManagers.map((m) => m.email))).toBe(mockManagers.length);
  });

  it('turns login off for a few', () => {
    const off = mockManagers.filter((m) => !m.loginEnabled).length;
    expect(off).toBeGreaterThanOrEqual(1);
    expect(off).toBeLessThanOrEqual(10);
  });

  it('stores no password and starts with no one removed', () => {
    for (const m of mockManagers) {
      expect(Object.keys(m).some((k) => /pass/i.test(k))).toBe(false);
      expect(m.removedOn).toBeNull();
      expect(m.permissions.length).toBeGreaterThan(0);
    }
  });

  it('is the same on every run', () => {
    expect(generateMockManagers()).toEqual(mockManagers);
  });

  it('hands out copies', async () => {
    const list = await getManagers();
    list[0]!.firstName = 'Changed';
    expect(mockManagers[0]!.firstName).not.toBe('Changed');
  });
});
