import type { CheckKey, CheckStatus, Site } from './types';

// Invented sample data for the prototype. It copies the proportions of one
// real client portfolio (counts only, see docs/user-stories.md) and nothing
// else: every name, street and person here is made up.

const SUBURB_SIZES: ReadonlyArray<readonly [string, number]> = [
  ['Erskine Park', 23],
  ['Smithfield', 18],
  ['Prestons', 14],
  ['Parramatta', 13],
  ['Banksmeadow', 12],
  ['Wetherill Park', 11],
  ['Moorebank', 10],
  ['Eastern Creek', 9],
  ['Alexandria', 9],
  ['Campbelltown', 8],
  ['Port Kembla', 8],
  ['Silverwater', 7],
  ['St Peters', 7],
  ['Rydalmere', 6],
  ['Seven Hills', 6],
  ['Arndell Park', 6],
  ['Ingleburn', 5],
  ['Minto', 5],
  ['Botany', 5],
  ['Mascot', 4],
  ['Chullora', 4],
  ['Granville', 4],
  ['Auburn', 3],
  ['Lidcombe', 3],
  ['Yennora', 3],
  ['Huntingwood', 3],
  ['Kemps Creek', 2],
  ['Marsden Park', 2],
  ['Albion Park', 2],
  ['Unanderra', 2],
  ['Kembla Grange', 2],
  ['Kurnell', 1],
  ['Riverstone', 1],
  ['Tomago', 1],
  ['Beresfield', 1],
  ['Rutherford', 1],
  ['Thornton', 1],
];

const PREFIXES = [
  'Northgate',
  'Harbourside',
  'Wattle Road',
  'Central Gardens',
  'Riverside',
  'Southern',
  'Eastpoint',
  'Greenfields',
  'Bayview',
  'Macarthur',
  'Pacific',
  'Kingsway',
  'Lakeside',
  'Parkview',
  'Illawarra',
  'Millrace',
  'Dockside',
  'Ironbark',
  'Westlink',
  'Highbury',
  'Coachwood',
  'Redgum',
  'Silverleaf',
  'Stonebridge',
  'Bluegum',
  'Gateway',
  'Summit',
  'Coastal',
  'Meridian',
  'Horizon',
  'Junction',
  'Orchard',
  'Quarry Hill',
  'Tallowwood',
  'Banksia',
];

const KINDS = [
  'Distribution Centre',
  'Business Park',
  'Industrial Estate',
  'Logistics Hub',
  'Trade Centre',
  'Office Park',
  'Cold Store',
  'Freight Terminal',
  'Homemaker Centre',
  'Warehouse',
  'Corporate Campus',
  'Medical Suites',
];

const PARTS = ['Warehouse', 'Building', 'Unit', 'Stage', 'Lot', 'Level'];

const STREETS = [
  'Ironbark Way',
  'Foreshore Drive',
  'Old Mill Lane',
  'Station Parade',
  'Canal Quay',
  'Lakeview Road',
  'Foundry Lane',
  'Sawmill Road',
  'Marina Parade',
  'Orchard Street',
  'Saltbush Road',
  'Tannery Road',
  'Reservoir Lane',
  'Garden Row',
  'Dairy Lane',
  'Cooper Lane',
  'Wharf Lane',
  'Pelican Row',
  'Jetty Road',
  'Quarry Road',
  'Brickworks Drive',
  'Freight Road',
  'Kiln Street',
  'Rail Siding Road',
  'Timber Lane',
];

const GIVEN = [
  'Alex',
  'Priya',
  'Sam',
  'Jordan',
  'Casey',
  'Morgan',
  'Taylor',
  'Riley',
  'Jamie',
  'Chris',
  'Mei',
  'Arjun',
  'Lena',
];

const FAMILY = [
  'Nguyen',
  'Raman',
  "O'Connor",
  'Lee',
  'Walker',
  'Blake',
  'Singh',
  'Chen',
  'Kowalski',
  'Haddad',
  'Rossi',
  'Tran',
  'Murphy',
  'Patel',
  'Kaur',
];

// Fixed sample rows that exercise escaping, CSV quoting and long names.
const SPECIAL_NAMES: ReadonlyMap<number, string> = new Map([
  [
    0,
    'Harbourside Business Park, Building C, Units 1 to 12 and the shared loading dock on the eastern boundaries',
  ],
  [15, 'Smith & Sons Cold Storage, Warehouse 2'],
  [33, "O'Connell Street Trade Centre"],
  [60, '-18 Degrees Cold Store, Unit 2'],
]);

const NO_MANAGERS = new Set([40, 120, 200]);

/** A small seeded random number generator (mulberry32), so the data is the
 * same on every run. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)]!;
}

type Pattern = Record<CheckKey, CheckStatus> | null;

function checkPatterns(): Pattern[] {
  const of = (diagram: boolean, manual: boolean, training: boolean) => ({
    diagram: diagram ? ('missing' as const) : ('met' as const),
    manual: manual ? ('missing' as const) : ('met' as const),
    training: training ? ('missing' as const) : ('met' as const),
  });
  const repeat = (n: number, p: Pattern) => Array.from({ length: n }, () => p);
  return [
    ...repeat(7, null),
    ...repeat(46, of(false, false, false)),
    ...repeat(4, of(true, true, true)),
    ...repeat(10, of(true, false, true)),
    ...repeat(14, of(false, true, true)),
    ...repeat(8, of(true, false, false)),
    ...repeat(13, of(false, true, false)),
    ...repeat(120, of(false, false, true)),
  ];
}

export function generateMockSites(): Site[] {
  const random = seeded(20261214);
  const suburbs = shuffle(
    SUBURB_SIZES.flatMap(([name, n]) => Array.from({ length: n }, () => name)),
    random
  );
  const patterns = shuffle(checkPatterns(), random);
  // 13 given and 15 family names pair up uniquely for the first 55 people.
  const people = Array.from(
    { length: 55 },
    (_, i) => `${GIVEN[i % GIVEN.length]} ${FAMILY[i % FAMILY.length]}`
  );

  const usedNames = new Set(SPECIAL_NAMES.values());
  let id = 8400;
  let managerOffset = 0;

  return suburbs.map((suburb, i) => {
    id += 1 + Math.floor(random() * 15);

    let name = SPECIAL_NAMES.get(i);
    while (
      name === undefined ||
      (!SPECIAL_NAMES.has(i) && usedNames.has(name))
    ) {
      const base = `${pick(PREFIXES, random)} ${pick(KINDS, random)}`;
      name =
        random() < 0.55
          ? `${base}, ${pick(PARTS, random)} ${1 + Math.floor(random() * 24)}`
          : base;
      if (usedNames.has(name)) name = undefined;
    }
    usedNames.add(name);

    const street = pick(STREETS, random);
    const managerCount = NO_MANAGERS.has(i) ? 0 : 2 + Math.floor(random() * 14);
    const managers = Array.from(
      { length: managerCount },
      // A stride of 8 (coprime with 55) keeps each site's managers distinct
      // and mixed.
      (_, k) => people[(managerOffset + k * 8) % people.length]!
    );
    managerOffset += managerCount;

    return {
      id,
      name,
      address: {
        street:
          i % 19 === 7 && i <= 197
            ? `Building ${String.fromCharCode(65 + (i % 5))}\n${street}`
            : street,
        suburb,
        state: 'NSW',
        postcode:
          i % 24 === 3 && i <= 195
            ? ''
            : String(2000 + Math.floor(random() * 800)),
        country: i % 26 === 11 && i <= 193 ? '' : 'Australia',
      },
      checks: patterns[i]!,
      managers,
    };
  });
}

export const mockSites: readonly Site[] = generateMockSites();
