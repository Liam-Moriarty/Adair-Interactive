import { describe, expect, it } from 'vitest';
import { parseSiteId } from './load';

describe('parseSiteId', () => {
  it('reads a plain site ID', () => {
    expect(parseSiteId('8409')).toBe(8409);
  });

  it('refuses IDs that are not written the one way the app links to them', () => {
    expect(parseSiteId('08409')).toBeUndefined();
    expect(parseSiteId('0')).toBeUndefined();
    expect(parseSiteId('84a')).toBeUndefined();
    expect(parseSiteId('')).toBeUndefined();
  });
});
