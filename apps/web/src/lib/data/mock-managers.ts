import { mockSites } from './mock-sites';
import { PRESETS, type PermissionKey, type PresetKey } from './permissions';
import { pick, seeded } from './random';
import type { Manager } from './types';

const PRESET_MIX: readonly PresetKey[] = [
  'view-only',
  'view-only',
  'edit-records',
  'edit-records',
  'edit-records',
  'everything',
];

// A few managers get hand-made ticks, so the panel shows more than presets.
const CUSTOM: readonly PermissionKey[] = [
  'compliance-view',
  'annual-report-view',
  'training-view',
  'tenants-view',
  'tenants-add',
  'wardens-view',
  'wardens-update',
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');

/** One sample manager per name on the sample sites, so each manager's sites
 * match what the Sites page shows. Same result on every run. */
export function generateMockManagers(): Manager[] {
  const random = seeded(8231);
  const names = [...new Set(mockSites.flatMap((s) => s.managers))].sort();
  const usernames = new Set<string>();

  return names.map((full, i) => {
    const [firstName, ...rest] = full.split(' ');
    const lastName = rest.join(' ');
    let username = `${slug(firstName!).charAt(0)}${slug(lastName)}`;
    for (let n = 2; usernames.has(username); n++) {
      username = `${slug(firstName!).charAt(0)}${slug(lastName)}${n}`;
    }
    usernames.add(username);

    const phone =
      random() < 0.75
        ? `04${Math.floor(random() * 10)}${Math.floor(random() * 10)} ${String(
            100 + Math.floor(random() * 900)
          )} ${String(100 + Math.floor(random() * 900))}`
        : null;

    return {
      id: 501 + i,
      firstName: firstName!,
      lastName,
      username,
      email: `${username}@example.com`,
      phone,
      siteIds: mockSites
        .filter((s) => s.managers.includes(full))
        .map((s) => s.id),
      permissions:
        i % 11 === 4 ? [...CUSTOM] : [...PRESETS[pick(PRESET_MIX, random)]],
      loginEnabled: i % 15 !== 6,
      removedOn: null,
    };
  });
}

export const mockManagers: readonly Manager[] = generateMockManagers();
