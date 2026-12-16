import { mockManagers } from './mock-managers';
import { fromSampleSites } from './site-ids';
import type { Manager } from './types';

// The only way the app reads managers. Swap the body for an API or database
// call later; callers keep the same signature.
/** siteIds: the sites to put these sample managers on, when the app isn't
 * using the sample sites. */
export async function getManagers(
  siteIds?: readonly number[]
): Promise<Manager[]> {
  return structuredClone([...mockManagers]).map((m) => ({
    ...m,
    siteIds: fromSampleSites(m.siteIds, siteIds),
  }));
}
