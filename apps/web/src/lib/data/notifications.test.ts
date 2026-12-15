import { describe, expect, it } from 'vitest';
import { getNotifications } from './notifications';
import { getSiteDetail } from './sites';

describe('sample notifications', () => {
  const today = new Date(2026, 11, 16);

  it('are the soonest visits still to come, soonest first', async () => {
    const list = await getNotifications(today);
    expect(list).toHaveLength(5);
    const dates = list.map((n) => n.date);
    expect(dates).toEqual([...dates].sort());
    expect(dates[0]! >= '2026-12-16').toBe(true);
    expect(new Set(list.map((n) => n.id)).size).toBe(5);
  });

  it('match a visit on the site they link to', async () => {
    for (const n of await getNotifications(today)) {
      const detail = (await getSiteDetail(n.siteId, today))!;
      expect(detail.site.name).toBe(n.siteName);
      expect(
        detail.visits.some((v) => v.date === n.date && v.kind === n.kind)
      ).toBe(true);
    }
  });
});
