import { mockManagers } from './mock-managers';
import type { Manager } from './types';

// The only way the app reads managers. Swap the body for an API or database
// call later; callers keep the same signature.
export async function getManagers(): Promise<Manager[]> {
  return structuredClone([...mockManagers]);
}
