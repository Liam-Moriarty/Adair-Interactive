import 'server-only';
import { mockSites } from '@/lib/data/mock-sites';
import { seeded } from '@/lib/data/random';
import {
  parseIso,
  todayInSydney,
  toIso,
  type IsoDate,
} from '@/lib/data/site-detail';
import type { CheckStatus, Site } from '@/lib/data/types';
import {
  createClient,
  SimproError,
  type ReadTool,
  type SimproClient,
} from './client';
import {
  toAddress,
  trainingBySite,
  type SimproJob,
  type SimproSchedule,
  type SimproSite,
  type SiteTraining,
} from './map';
import { uatSettings } from './settings';

export type UatData = {
  sites: Site[];
  /** By site ID. A site with no training is not in it. */
  training: Map<number, SiteTraining>;
};

const PAGE_SIZE = 100;
/** Far more than one client needs. Stops a fault using up the daily limit,
 * which another project shares. */
const MAX_PAGES = 20;

async function readAll<T>(
  client: SimproClient,
  tool: ReadTool,
  list: string,
  args: Record<string, unknown>
): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const answer = await client.read(tool, {
      ...args,
      page,
      page_size: PAGE_SIZE,
    });
    const rows = Array.isArray(answer[list]) ? (answer[list] as T[]) : [];
    all.push(...rows);
    if (rows.length < PAGE_SIZE) return all;
  }
  throw new SimproError(
    `Simpro UAT has more than ${MAX_PAGES * PAGE_SIZE} ${list} here.`
  );
}

const daysFrom = (iso: IsoDate, days: number): IsoDate => {
  const d = parseIso(iso);
  return toIso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
};

/** Simpro gives at most 31 days of schedules at once: the month behind, and
 * the two ahead. */
const scheduleWindows = (today: IsoDate) =>
  [-31, 0, 31].map((start) => ({
    date_from: daysFrom(today, start),
    date_to: daysFrom(today, start + 30),
  }));

/** Invented, because Simpro has no diagrams or manuals. */
const sampleCheck = (random: () => number): CheckStatus =>
  random() < 0.75 ? 'met' : 'missing';

/** Everything the app shows from Simpro for one client. */
export async function loadUat(
  client: SimproClient,
  customerId: number,
  today: IsoDate
): Promise<UatData> {
  const jobs = (stages: string[], issued_from?: IsoDate) =>
    readAll<SimproJob>(client, 'simprouat_search_jobs', 'jobs', {
      customer_id: customerId,
      description: 'Training',
      stages,
      ...(issued_from ? { issued_from } : {}),
    });
  const [found, done, open, ...schedules] = await Promise.all([
    readAll<SimproSite>(client, 'simprouat_search_sites', 'sites', {
      customer_ids: [customerId],
    }),
    jobs(['Complete', 'Invoiced', 'Archived'], daysFrom(today, -730)),
    jobs(['Pending', 'Progress']),
    ...scheduleWindows(today).map((window) =>
      readAll<SimproSchedule>(
        client,
        'simprouat_list_schedules',
        'schedules',
        window
      )
    ),
  ]);
  const training = trainingBySite([...done, ...open], schedules.flat(), today);
  const sites = found.map((site, i): Site => {
    const random = seeded(site.id);
    return {
      id: site.id,
      name: site.name,
      address: toAddress(site),
      checks: {
        diagram: sampleCheck(random),
        manual: sampleCheck(random),
        training: training.get(site.id)?.met ? 'met' : 'missing',
      },
      // Invented people, in the same places moveToSites puts them.
      managers: mockSites[i]?.managers ?? [],
    };
  });
  return { sites, training };
}

/** Loads at most once in a while. Callers that arrive during a load share it,
 * and a failed one is not kept. */
export function keepFor<T>(
  ms: number,
  load: () => Promise<T>,
  now: () => number = Date.now
): () => Promise<T> {
  let kept: { value: Promise<T>; until: number } | null = null;
  return () => {
    if (kept && now() < kept.until) return kept.value;
    const value = load();
    const mine = { value, until: now() + ms };
    kept = mine;
    value.catch(() => {
      if (kept === mine) kept = null;
    });
    return value;
  };
}

const HOUR = 60 * 60 * 1000;

// Kept on globalThis, so a code change in development doesn't load it again.
// In memory only: client data is never written to disk.
const store = globalThis as typeof globalThis & {
  simproUat?: { for: string; get: () => Promise<UatData> };
};

export const usesUat = () => uatSettings() !== null;

/** What Simpro UAT holds for the client, or null on invented data. */
export function uatData(): Promise<UatData> | null {
  const settings = uatSettings();
  if (!settings) return null;
  const today = toIso(todayInSydney());
  const { companyId, customerId } = settings;
  const key = [companyId, customerId, today].join('|');
  if (store.simproUat?.for !== key)
    store.simproUat = {
      for: key,
      get: keepFor(HOUR, () =>
        loadUat(createClient(settings), customerId, today)
      ),
    };
  return store.simproUat.get();
}
