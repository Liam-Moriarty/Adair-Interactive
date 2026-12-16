import { mockSites } from './mock-sites';
import { buildSiteDetail, todayInSydney, type SiteDetail } from './site-detail';
import type { Site } from './types';

// The only way the app reads site data. Swap the bodies for an API or
// database call later; callers keep the same signatures.
export async function getSites(): Promise<Site[]> {
  return structuredClone([...mockSites]);
}

export async function getSiteDetail(
  id: number,
  today: Date = todayInSydney()
): Promise<SiteDetail | undefined> {
  const site = mockSites.find((s) => s.id === id);
  return site ? buildSiteDetail(structuredClone(site), today) : undefined;
}

/** The same for several sites at once, in the order asked for. */
export async function getSiteDetails(
  ids: readonly number[],
  today: Date = todayInSydney()
): Promise<SiteDetail[]> {
  const found = await Promise.all(ids.map((id) => getSiteDetail(id, today)));
  return found.filter((d) => d !== undefined);
}

export async function getSite(id: number): Promise<Site | undefined> {
  const site = mockSites.find((s) => s.id === id);
  return site ? structuredClone(site) : undefined;
}
