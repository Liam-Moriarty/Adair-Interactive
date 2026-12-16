// Turns Simpro's records into the app's own. Descriptions, notes and prices
// stop here: they are internal, so only what is worked out from them goes on.

import type {
  ComplianceTraining,
  IsoDate,
  Visit,
} from '@/lib/data/site-detail';
import type { Site } from '@/lib/data/types';

/** Only the fields the app uses. */
export type SimproSite = {
  id: number;
  name: string;
  address_parts: {
    street: string | null;
    suburb: string | null;
    state: string | null;
    postcode: string | null;
  } | null;
};
export type SimproJob = {
  id: number;
  stage: string | null;
  status: string | null;
  site: { id: number } | null;
  completed_date: IsoDate | null;
  due_date: IsoDate | null;
  description: string | null;
};
export type SimproSchedule = {
  job_id: number | null;
  staff: { name: string | null } | null;
  date: IsoDate;
  blocks: { start: string; end: string }[] | null;
};

export type SiteTraining = {
  /** Training, then exercise. Always both. */
  trainings: ComplianceTraining[];
  visits: Visit[];
  /** The training check: done within the last year. */
  met: boolean;
};

export const toAddress = ({ address_parts }: SimproSite): Site['address'] => ({
  street: address_parts?.street ?? '',
  suburb: address_parts?.suburb ?? '',
  state: address_parts?.state ?? '',
  postcode: address_parts?.postcode ?? '',
  country: 'Australia',
});

/**
 * Whether the work was carried out. Most finished jobs in UAT have been
 * archived, but so have declined ones, some with a completed date, so an
 * archived job's status has to say it was done.
 */
export function isDone(job: SimproJob): boolean {
  if (!job.completed_date) return false;
  if (job.stage === 'Complete' || job.stage === 'Invoiced') return true;
  const status = job.status ?? '';
  return (
    job.stage === 'Archived' &&
    /completed|invoice|paid/i.test(status) &&
    !/declined/i.test(status)
  );
}

/** Every job here mentions training, so one is training unless it is only an
 * exercise. */
export function kindsOf(
  description: string | null
): ComplianceTraining['kind'][] {
  const text = description ?? '';
  const exercise = /evacuation exercise/i.test(text);
  const training = !exercise || /warden training/i.test(text);
  return [
    ...(training ? (['training'] as const) : []),
    ...(exercise ? (['exercise'] as const) : []),
  ];
}

const visitName = (kinds: ComplianceTraining['kind'][]) =>
  kinds.length === 2
    ? 'Warden training and evacuation exercise'
    : kinds[0] === 'exercise'
      ? 'Evacuation exercise'
      : 'Warden training';

/** Simpro writes a time with its date, "2024-12-10T08:00:00+11:00", already in
 * the site's own time zone. */
const clock = (time: string | null) =>
  time?.match(/(?:^|T)(\d{2}:\d{2})/)?.[1] ?? [];

/** 29 February goes to 1 March. */
function yearLater(iso: IsoDate): IsoDate {
  const next = `${Number(iso.slice(0, 4)) + 1}${iso.slice(4)}`;
  return next.endsWith('-02-29') ? `${next.slice(0, 4)}-03-01` : next;
}

/**
 * One visit, however many people and blocks of time are booked for it. One
 * still to come is the next day booked. One that was done is the last day
 * booked before the job was closed, which can be days after the visit.
 */
function toVisit(
  job: SimproJob,
  booked: readonly SimproSchedule[],
  today: IsoDate
): Visit | null {
  const completedOn = doneBy(job, today) ? job.completed_date : null;
  const days = booked.map((s) => s.date).sort();
  const date = completedOn
    ? (days.filter((d) => d <= completedOn).at(-1) ?? completedOn)
    : (days.find((d) => d >= today) ?? days.at(-1));
  if (!date) return null;
  const that = booked.filter((s) => s.date === date);
  const blocks = that.flatMap((s) => s.blocks ?? []);
  const names = [...new Set(that.flatMap((s) => s.staff?.name ?? []))];
  return {
    jobNumber: job.id,
    date,
    start: blocks.flatMap((b) => clock(b.start)).sort()[0] ?? null,
    end:
      blocks
        .flatMap((b) => clock(b.end))
        .sort()
        .at(-1) ?? null,
    kind: visitName(kindsOf(job.description)),
    technician: names.join(', ') || 'Not recorded',
    stage: completedOn ? 'Complete' : 'Scheduled',
    dueDate: job.due_date ?? date,
    completedOn,
  };
}

const OPEN_STAGES = ['Pending', 'Progress'];

/** Done, as things stood on a day. With a fixed test date, work finished
 * after it is still to come. */
const doneBy = (job: SimproJob, day: IsoDate) =>
  isDone(job) && job.completed_date! <= day;

/** Each site's training, from the client's training jobs and the schedules.
 * A site with no done or open job is left out. */
export function trainingBySite(
  jobs: readonly SimproJob[],
  schedules: readonly SimproSchedule[],
  today: IsoDate
): Map<number, SiteTraining> {
  const booked = new Map<number, SimproSchedule[]>();
  for (const s of schedules)
    if (s.job_id !== null)
      booked.set(s.job_id, [...(booked.get(s.job_id) ?? []), s]);

  const bySite = new Map<number, SimproJob[]>();
  for (const job of jobs) {
    if (!job.site) continue;
    if (!OPEN_STAGES.includes(job.stage ?? '') && !isDone(job)) continue;
    bySite.set(job.site.id, [...(bySite.get(job.site.id) ?? []), job]);
  }

  return new Map(
    [...bySite].map(([siteId, list]) => {
      const trainings = (['training', 'exercise'] as const).map((kind) => {
        const lastDone =
          list
            .filter(
              (j) => doneBy(j, today) && kindsOf(j.description).includes(kind)
            )
            .map((j) => j.completed_date!)
            .sort()
            .at(-1) ?? null;
        return {
          kind,
          lastDone,
          frequency: 'Annually' as const,
          nextDue: lastDone && yearLater(lastDone),
        };
      });
      const visits = list
        .map((job) => toVisit(job, booked.get(job.id) ?? [], today))
        .filter((v) => v !== null)
        .sort((a, b) => b.date.localeCompare(a.date));
      const due = trainings[0]!.nextDue;
      return [siteId, { trainings, visits, met: due !== null && due >= today }];
    })
  );
}
