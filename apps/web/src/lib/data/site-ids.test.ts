import { expect, it } from 'vitest';
import { getManagers } from './managers';
import { getReports } from './reports';
import { moveToSites } from './site-ids';

it('puts sample records on the sites that exist', () => {
  expect(moveToSites([2, 3], [1, 2, 3], [10, 20, 30])).toEqual([20, 30]);
  expect(moveToSites([3], [1, 2, 3], [10, 20])).toEqual([]);
});

it('gives managers and reports only sites from the list they are given', async () => {
  const real = [901, 902, 903];
  const ids = [
    ...(await getManagers(real)).flatMap((m) => m.siteIds),
    ...(await getReports(real)).flatMap((r) => r.siteIds),
  ];
  expect(new Set(ids)).toEqual(new Set(real));
});
