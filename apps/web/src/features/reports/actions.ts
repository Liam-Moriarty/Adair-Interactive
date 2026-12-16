'use server';

import type { SiteDetail } from '@/lib/data/site-detail';
import { getSiteDetails } from '@/lib/data/sites';

/** The sites in a report. On the server, where Simpro can be read. Takes
 * anything, since a browser can send anything; an unknown site is left out. */
export async function reportSites(ids: unknown): Promise<SiteDetail[]> {
  if (!Array.isArray(ids)) return [];
  const wanted = ids.filter((id): id is number => Number.isSafeInteger(id));
  return getSiteDetails([...new Set(wanted)]);
}
