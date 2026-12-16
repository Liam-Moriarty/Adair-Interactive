import { mockSites } from './mock-sites';

const SAMPLE_IDS = mockSites.map((s) => s.id);

/** Swaps each site for the one in the same place in another list, so sample
 * records point at sites that exist. */
export function moveToSites(
  ids: readonly number[],
  from: readonly number[],
  to: readonly number[]
): number[] {
  const place = new Map(from.map((id, i) => [id, i]));
  return ids.flatMap((id) => to[place.get(id) ?? -1] ?? []);
}

/** The same from the sample sites, or no change when no list is given. */
export const fromSampleSites = (
  ids: readonly number[],
  to: readonly number[] | undefined
) => (to ? moveToSites(ids, SAMPLE_IDS, to) : [...ids]);
