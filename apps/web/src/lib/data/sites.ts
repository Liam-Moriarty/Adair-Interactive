import { mockSites } from './mock-sites';
import type { Site } from './types';

// The only way the app reads site data. Swap the bodies for an API or
// database call later; callers keep the same signatures.
export async function getSites(): Promise<Site[]> {
  return structuredClone([...mockSites]);
}

export async function getSite(id: number): Promise<Site | undefined> {
  const site = mockSites.find((s) => s.id === id);
  return site ? structuredClone(site) : undefined;
}
