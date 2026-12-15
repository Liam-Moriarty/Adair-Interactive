import { cache } from 'react';
import { getSiteDetail } from '@/lib/data/sites';

/** A site ID as the app writes it in links: digits, no leading zero. Any
 * other spelling (08409) is not found, so each site has one address. */
export function parseSiteId(id: string): number | undefined {
  return /^[1-9]\d*$/.test(id) ? Number(id) : undefined;
}

/** One lookup per request, shared by the site layout and its tab pages. */
export const loadSiteDetail = cache(async (id: string) => {
  const siteId = parseSiteId(id);
  return siteId === undefined ? undefined : getSiteDetail(siteId);
});
