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
  start: string; // 08:00
  end: string;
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
  wardens: number;
  tenants: number;
  tenantedLevels: number;
  hours: OpeningHours[];
  systems: string[];
};

export type Warden = {
  group: 'emergency-management-team' | 'emergency-control-organisation';
  position: string;
  name: string;
  tenancy: string;
  level: string;
  phone: string;
  email: string;
  trainingLevel: 'Basic' | 'Initial' | 'Intermediate' | 'Advanced';
  trainedOn: IsoDate;
};

export type Tenant = {
  name: string;
  level: string;
  contactName: string;
  phone: string;
  email: string;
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
  contacts: Contact[];
  documents: SiteDocument[];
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
const BUSINESSES = [
  'Coastline Freight',
  'Northwind Logistics',
  'Bluegum Packaging',
  'Harbour Cold Chain',
  'Meridian Office Supplies',
  'Summit Medical Group',
  'Ironbark Engineering',
  'Pacific Retail Group',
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
    .map((name, i) => {
      const contactName = person();
      return {
        name,
        level: `Level ${(i % levels) + 1}`,
        contactName,
        phone: phone(),
        email: email(contactName),
      };
    });

  const wardenCount = between(3, 14);
  const wardens: Warden[] = Array.from({ length: wardenCount }, (_, i) => {
    const name = person();
    const lead = [
      'Chief Warden',
      'Deputy Chief Warden',
      'Communications Officer',
    ];
    const inTeam = i < Math.min(3, wardenCount - 1);
    const tenancy = tenants[i % tenants.length]!;
    return {
      group: inTeam
        ? 'emergency-management-team'
        : 'emergency-control-organisation',
      position: inTeam
        ? lead[i]!
        : pick(
            ['Floor Warden', 'Area Warden', 'Warden', 'First Aid Officer'],
            random
          ),
      name,
      tenancy: tenancy.name,
      level: tenancy.level,
      phone: phone(),
      email: email(name),
      trainingLevel: pick(
        ['Basic', 'Initial', 'Intermediate', 'Advanced'] as const,
        random
      ),
      trainedOn: toIso(addDays(day, -between(20, 700))),
    };
  });

  const weekday = { open: '07:00', close: '17:00' };
  const facility: Facility = {
    staffOnSite: between(10, 250),
    levels,
    nonStandardLevels: between(0, 2),
    wardens: wardenCount,
    tenants: tenantCount,
    tenantedLevels: Math.min(levels, tenantCount),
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

/** Today's date in Sydney, as a local midnight Date. The portal's clients are
 * in New South Wales, so the server's own time zone must not decide the day. */
export function todayInSydney(now: Date = new Date()): Date {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Australia/Sydney',
  })
    .format(now)
    .split('-')
    .map(Number);
  return new Date(y!, m! - 1, d!);
}
