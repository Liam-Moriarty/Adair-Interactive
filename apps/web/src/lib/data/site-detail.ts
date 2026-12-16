import { pick, seeded, shuffle } from './random';
import type { Site } from './types';

// Invented detail for one site: everything its tabs show. Dates are worked
// out from "today" so they always agree with the site's stored checks.

export type IsoDate = string; // YYYY-MM-DD

export type ComplianceDocument = {
  kind: 'diagram' | 'manual';
  fileName: string;
  uploadedOn: IsoDate;
  validUntil: IsoDate;
};

export type Frequency = 'Annually' | 'Semi annually';

export type ComplianceTraining = {
  kind: 'training' | 'exercise';
  lastDone: IsoDate | null;
  frequency: Frequency;
  nextDue: IsoDate | null;
};

export type Visit = {
  jobNumber: number;
  date: IsoDate;
  start: string | null; // 08:00, or null when not recorded
  end: string | null;
  kind: string;
  technician: string;
  stage: 'Scheduled' | 'Complete';
  dueDate: IsoDate;
  completedOn: IsoDate | null;
};

export type SiteFile = {
  kind: 'diagram' | 'manual';
  area: string;
  fileName: string;
  developedOn: IsoDate;
  validUntil: IsoDate;
};

export type OpeningHours = {
  day: string;
  open: string | null; // null when closed
  close: string | null;
};

export type Facility = {
  staffOnSite: number;
  levels: number;
  nonStandardLevels: number;
  hours: OpeningHours[];
  systems: string[];
};

/** The current portal's positions, most senior first (read 16 Dec 2026). */
export const WARDEN_POSITIONS = [
  'Chief Warden',
  'Deputy Chief Warden',
  'Communications Officer',
  'Emergency Response Team',
  'Zone Warden',
  'Area Warden',
  'Floor Warden',
  'Warden',
  'Stair Warden',
  'First Aid Officer',
  'Escorts',
] as const;
export type WardenPosition = (typeof WARDEN_POSITIONS)[number];

export const TRAINING_LEVELS = [
  'Basic',
  'Initial',
  'Intermediate',
  'Advanced',
] as const;

export type Warden = {
  id: number;
  position: WardenPosition;
  name: string;
  /** Null for the three roles that cover the whole building. */
  tenancy: string | null;
  level: string | null;
  phone: string | null;
  email: string | null;
  location: string | null;
  trainingLevel: (typeof TRAINING_LEVELS)[number] | null;
  trainedOn: IsoDate | null;
};

/** What a tenant uses a level for: the current portal's list (read 16 Dec
 * 2026). */
export const TENANT_USES = [
  'Warehouse',
  'Retail',
  'Office',
  'Education',
  'Health Care',
  'Other',
] as const;
export type TenantUse = (typeof TENANT_USES)[number];

export type Tenant = {
  id: number;
  name: string;
  /** Each level or unit they are on. At least one. */
  floors: { level: string; use: TenantUse; location: string | null }[];
  /** The main contact. */
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  otherContacts: { name: string; email: string | null; phone: string | null }[];
  /** What they sign in with, or null when they can't. */
  username: string | null;
};

export type Contact = {
  title: string;
  name: string;
  position: string;
  department: string;
  phone: string;
  email: string;
};

export type SiteDocument = {
  folder: string;
  name: string;
  date: IsoDate;
  sizeKb: number;
};

export type SiteDetail = {
  site: Site;
  compliance: {
    documents: ComplianceDocument[];
    trainings: ComplianceTraining[];
  };
  visits: Visit[];
  files: SiteFile[];
  facility: Facility;
  equipment: { installed: string[]; other: string };
  wardens: Warden[];
  tenants: Tenant[];
  /** Null when they can't be read yet. */
  contacts: Contact[] | null;
  documents: SiteDocument[] | null;
  reviewingOfficer: string;
};

// The current portal's equipment groups and items (read 15 Dec 2026).
export const EQUIPMENT_GROUPS: ReadonlyArray<{
  name: string;
  items: readonly string[];
}> = [
  {
    name: 'Command, control and communication',
    items: [
      'EWIS',
      'OWS (Evac)',
      'OWS (Alert/Evac)',
      'Fire Indicator Panel',
      'Red Manual Call Point',
      'Emergency Call Point',
      'Public Address System',
      'Radios',
      'Portable Evac Unit',
      'DECT Phone',
      'Sirens',
      'Whistle',
    ],
  },
  {
    name: 'Detection',
    items: [
      'Smoke Detectors',
      'Thermal Detectors',
      'Aspiration Smoke Detectors (ASD)',
      'Carbon Monoxide (CO) Detectors',
    ],
  },
  {
    name: 'Egress',
    items: [
      'Fire Door',
      'Smoke Door',
      'Access Control System',
      'Break Glass Door Release',
      'External Stairs',
      'Fire Isolated Stairs',
      'Pressurised Fire Isolated Stairs',
      'Fire Isolated Tunnel',
    ],
  },
  { name: 'Emergency', items: ['Spill Kits', 'First Aid Kits'] },
  {
    name: 'First attack firefighting',
    items: ['Extinguishers', 'Hose Reels', 'Hydrant', 'Blanket'],
  },
  {
    name: 'Suppression',
    items: [
      'Sprinkler',
      'Drencher',
      'Gas',
      'Wet Chem',
      'Mist',
      'Foam',
      'Dry Pipe Sprinkler System',
      'Pre-Action Sprinkler System',
    ],
  },
  { name: 'Signage', items: ['Exit Signs', 'Emergency Lighting'] },
  {
    name: 'Plant',
    items: [
      'Electrical Switchboard',
      'Gas Shut-off Valves',
      'Lifts',
      'A/C Shut Down',
    ],
  },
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
  'Noah',
  'Ava',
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
const BUSINESSES: { name: string; use: TenantUse }[] = [
  { name: 'Coastline Freight', use: 'Warehouse' },
  { name: 'Northwind Logistics', use: 'Warehouse' },
  { name: 'Bluegum Packaging', use: 'Warehouse' },
  { name: 'Harbour Cold Chain', use: 'Warehouse' },
  { name: 'Meridian Office Supplies', use: 'Retail' },
  { name: 'Summit Medical Group', use: 'Health Care' },
  { name: 'Ironbark Engineering', use: 'Office' },
  { name: 'Pacific Retail Group', use: 'Retail' },
];
const SYSTEMS = [
  'Fire Indicator Panel',
  'EWIS panel',
  'Sprinkler valve set',
  'Booster assembly',
  'Smoke exhaust fans',
  'Emergency lighting test switch',
];
const TECHNICIANS = ['Jordan Blake', 'Mei Chen', 'Sam Haddad', 'Riley Patel'];
const VISIT_KINDS = [
  'Warden training',
  'Evacuation exercise',
  'Emergency equipment inspection',
];

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addYears = (d: Date, n: number) =>
  new Date(d.getFullYear() + n, d.getMonth(), d.getDate());
const parseIso = (iso: IsoDate) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
};

const FREQUENCY_DAYS: Record<Frequency, number> = {
  Annually: 365,
  'Semi annually': 182,
};

/** Builds the invented detail of one site for the given day. */
export function buildSiteDetail(site: Site, today: Date): SiteDetail {
  const random = seeded(site.id * 7919);
  const between = (min: number, max: number) =>
    min + Math.floor(random() * (max - min + 1));
  const person = () => `${pick(GIVEN, random)} ${pick(FAMILY, random)}`;
  const phone = () => `0400 000 ${String(between(0, 999)).padStart(3, '0')}`;
  const email = (name: string) =>
    `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`;
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const code = `AU${String(site.id).slice(-3)}`;

  const documents: ComplianceDocument[] = [];
  const trainings: ComplianceTraining[] = [];
  const files: SiteFile[] = [];
  const visits: Visit[] = [];
  let jobNumber = 400_000 + site.id * 3;

  if (site.checks) {
    for (const kind of ['diagram', 'manual'] as const) {
      const met = site.checks[kind] === 'met';
      if (!met && random() < 0.4) continue; // no file on record
      const uploaded = met
        ? addDays(day, -between(30, 1500))
        : addDays(addYears(day, -5), -between(10, 400));
      const validUntil = addYears(uploaded, 5);
      const fileName = `${code}_${kind === 'diagram' ? 'EVACUATION_DIAGRAM' : 'EMERGENCY_MANUAL'}_V${between(1, 3)}.0`;
      documents.push({
        kind,
        fileName,
        uploadedOn: toIso(uploaded),
        validUntil: toIso(validUntil),
      });
      files.push({
        kind,
        area: kind === 'diagram' ? 'Whole building' : 'Site',
        fileName: `${fileName}.pdf`,
        developedOn: toIso(addDays(uploaded, -between(5, 30))),
        validUntil: toIso(validUntil),
      });
    }

    const trainingMet = site.checks.training === 'met';
    const rows: Array<[ComplianceTraining['kind'], boolean, Frequency]> = [
      ['training', trainingMet, random() < 0.5 ? 'Semi annually' : 'Annually'],
      ['exercise', trainingMet || random() < 0.7, 'Annually'],
    ];
    for (const [kind, met, frequency] of rows) {
      const length = FREQUENCY_DAYS[frequency];
      if (!met && random() < 0.3) {
        trainings.push({ kind, lastDone: null, frequency, nextDue: null });
        continue;
      }
      const last = met
        ? addDays(day, -between(5, length - 5))
        : addDays(day, -(length + between(10, 300)));
      const next = addDays(last, length);
      trainings.push({
        kind,
        lastDone: toIso(last),
        frequency,
        nextDue: toIso(next),
      });
      visits.push({
        jobNumber: jobNumber++,
        date: toIso(last),
        start: '08:00',
        end: kind === 'training' ? '11:30' : '09:00',
        kind: kind === 'training' ? 'Warden training' : 'Evacuation exercise',
        technician: pick(TECHNICIANS, random),
        stage: 'Complete',
        dueDate: toIso(last),
        completedOn: toIso(last),
      });
    }

    for (let i = 0, n = between(0, 2); i < n; i++) {
      const date = addDays(day, between(5, 120));
      visits.push({
        jobNumber: jobNumber++,
        date: toIso(date),
        ...pick(
          [
            { start: '08:00', end: '11:30' },
            { start: '09:30', end: '12:00' },
            { start: '13:00', end: '15:30' },
          ],
          random
        ),
        kind: pick(VISIT_KINDS, random),
        technician: pick(TECHNICIANS, random),
        stage: 'Scheduled',
        dueDate: toIso(addDays(date, between(0, 30))),
        completedOn: null,
      });
    }
  }

  const levels = between(1, 6);
  const tenantCount = between(1, 4);
  const tenants: Tenant[] = shuffle([...BUSINESSES], random)
    .slice(0, tenantCount)
    .map(({ name, use }, i) => {
      const contact = person();
      const [firstName, lastName] = contact.split(' ') as [string, string];
      return {
        id: i + 1,
        name,
        // Every tenantCount-th level from their first, so none are left over.
        floors: Array.from(
          { length: Math.max(1, Math.ceil((levels - i) / tenantCount)) },
          (_, n) => ({
            level: `Level ${((i + n * tenantCount) % levels) + 1}`,
            use,
            location: null,
          })
        ),
        firstName,
        lastName,
        phone: phone(),
        email: email(contact),
        otherContacts: [],
        // The first tenant of some buildings can sign in.
        username:
          i === 0 && levels > 2
            ? name.toLowerCase().replace(/[^a-z]+/g, '.')
            : null,
      };
    });

  const wardenCount = between(3, 14);
  const wardens: Warden[] = Array.from({ length: wardenCount }, (_, i) => {
    const name = person();
    const lead: WardenPosition[] = [
      'Chief Warden',
      'Deputy Chief Warden',
      'Communications Officer',
    ];
    const leads = i < Math.min(3, wardenCount - 1);
    const tenancy = tenants[i % tenants.length]!;
    return {
      id: i + 1,
      position: leads
        ? lead[i]!
        : pick(
            [
              'Floor Warden',
              'Area Warden',
              'Warden',
              'First Aid Officer',
            ] as const,
            random
          ),
      name,
      tenancy: leads ? null : tenancy.name,
      level: leads ? null : tenancy.floors[i % tenancy.floors.length]!.level,
      phone: phone(),
      email: email(name),
      location: null,
      trainingLevel: pick(TRAINING_LEVELS, random),
      trainedOn: toIso(addDays(day, -between(20, 700))),
    };
  });

  const weekday = { open: '07:00', close: '17:00' };
  const facility: Facility = {
    staffOnSite: between(10, 250),
    levels,
    nonStandardLevels: between(0, 2),
    hours: [
      ...['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => ({
        day: d,
        ...weekday,
      })),
      random() < 0.5
        ? { day: 'Saturday', open: '08:00', close: '12:00' }
        : { day: 'Saturday', open: null, close: null },
      { day: 'Sunday', open: null, close: null },
    ],
    systems: shuffle([...SYSTEMS], random).slice(0, between(0, 4)),
  };

  const allItems = EQUIPMENT_GROUPS.flatMap((g) => g.items);
  const installed = shuffle([...allItems], random).slice(0, between(12, 30));

  const contacts: Contact[] = Array.from({ length: between(1, 5) }, () => {
    const name = person();
    return {
      title: pick(['Mr', 'Ms', 'Mx'], random),
      name,
      position: pick(
        [
          'Building Manager',
          'Senior Building Manager',
          'Facilities Coordinator',
          'Property Manager',
        ],
        random
      ),
      department: pick(['Property', 'Facilities', 'Operations'], random),
      phone: phone(),
      email: email(name),
    };
  });

  const year = day.getFullYear();
  const folders = [
    `${year}`,
    `${year - 1}`,
    `Training records ${year - 1}`,
    `Diagrams and manuals ${year - 2}`,
  ];
  const siteDocuments: SiteDocument[] = Array.from(
    { length: between(4, 24) },
    (_, i) => {
      const folder = folders[i % folders.length]!;
      const docYear = Number(folder.match(/\d{4}/)![0]);
      const drawn = new Date(docYear, between(0, 11), between(1, 28));
      const date = drawn > day ? day : drawn;
      return {
        folder,
        name: `${code}_${pick(['TRGATT', 'EVAC', 'EPM', 'YAH', 'CERT'], random)}_${toIso(date)}_${between(1, 99)}.pdf`,
        date: toIso(date),
        sizeKb: between(80, 9000),
      };
    }
  );

  return {
    site,
    compliance: { documents, trainings },
    visits: visits.sort((a, b) => a.date.localeCompare(b.date)),
    files,
    facility,
    equipment: {
      installed,
      other: random() < 0.3 ? 'Emergency evacuation chair' : '',
    },
    wardens,
    tenants,
    contacts,
    documents: siteDocuments,
    reviewingOfficer: person(),
  };
}

export { parseIso, toIso };

/** A day to test with, when the test data is from another time. Never in a
 * build, which has no such data. */
function testDate(): Date | null {
  if (process.env.NODE_ENV !== 'development') return null;
  // Written out in full, or Next.js can't put it in browser code.
  const iso = process.env.NEXT_PUBLIC_TEST_DATE ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const day = parseIso(iso);
  return toIso(day) === iso ? day : null;
}

/** Today's date in Sydney, as a local midnight Date. The portal's clients are
 * in New South Wales, so the server's own time zone must not decide the day.
 * Asked about no moment in particular, it gives the test date if one is set. */
export function todayInSydney(now?: Date): Date {
  const fixed = now ? null : testDate();
  if (fixed) return fixed;
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Australia/Sydney',
  })
    .format(now ?? new Date())
    .split('-')
    .map(Number);
  return new Date(y!, m! - 1, d!);
}
