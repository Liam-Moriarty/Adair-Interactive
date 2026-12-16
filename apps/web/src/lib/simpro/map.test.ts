import { describe, expect, it } from 'vitest';
import {
  isDone,
  kindsOf,
  toAddress,
  trainingBySite,
  type SimproJob,
  type SimproSchedule,
} from './map';

const TODAY = '2024-11-30';

const job = (changes: Partial<SimproJob> = {}): SimproJob => ({
  id: 1,
  stage: 'Complete',
  status: null,
  site: { id: 10 },
  completed_date: '2024-06-01',
  due_date: null,
  description: 'Warden Training',
  ...changes,
});
const planned = (changes: Partial<SimproSchedule> = {}): SimproSchedule => ({
  job_id: 1,
  staff: { name: 'Lee Fox' },
  date: '2024-12-10',
  blocks: [{ start: '08:00', end: '11:00' }],
  ...changes,
});
const at = (jobs: SimproJob[], schedules: SimproSchedule[] = []) =>
  trainingBySite(jobs, schedules, TODAY).get(10)!;

describe('isDone', () => {
  it.each([
    ['Complete', null, '2024-06-01', true],
    ['Invoiced', null, '2024-06-01', true],
    ['Complete', null, null, false],
    ['Progress', null, '2024-06-01', false],
    ['Archived', '4a: Training Completed - For Invoicing', '2024-06-01', true],
    ['Archived', '3d. $0 (zero) Invoice : Fully-paid', '2024-06-01', true],
    ['Archived', '2h Declined to be archived', '2024-06-01', false],
    ['Archived', 'Archived Due to Aged', '2024-06-01', false],
    ['Archived', null, '2024-06-01', false],
  ])('%s, %s, %s: %s', (stage, status, completed_date, done) => {
    expect(isDone(job({ stage, status, completed_date }))).toBe(done);
  });
});

describe('kindsOf', () => {
  it.each([
    ['Warden Training', ['training']],
    ['Emergency plan and training', ['training']],
    ['EVACUATION EXERCISE, after training', ['exercise']],
    ['Warden training and evacuation exercise', ['training', 'exercise']],
    [null, ['training']],
  ])('%s', (text, kinds) => expect(kindsOf(text)).toEqual(kinds));
});

describe('toAddress', () => {
  it('copes with a site that has none', () => {
    const none = { street: '', suburb: '', state: '', postcode: '' };
    expect(toAddress({ id: 1, name: 'A', address_parts: null })).toEqual({
      ...none,
      country: 'Australia',
    });
  });
});

describe('trainingBySite', () => {
  it('takes the latest, due a year later', () => {
    const { trainings, met } = at([
      job({ id: 1, completed_date: '2023-05-01' }),
      job({ id: 2 }),
    ]);
    expect(trainings).toEqual([
      {
        kind: 'training',
        lastDone: '2024-06-01',
        frequency: 'Annually',
        nextDue: '2025-06-01',
      },
      {
        kind: 'exercise',
        lastDone: null,
        frequency: 'Annually',
        nextDue: null,
      },
    ]);
    expect(met).toBe(true);
  });

  it('is met up to the day it is due, and not by an exercise alone', () => {
    expect(at([job({ completed_date: '2023-11-30' })]).met).toBe(true);
    expect(at([job({ completed_date: '2023-11-29' })]).met).toBe(false);
    expect(at([job({ description: 'Evacuation exercise' })]).met).toBe(false);
  });

  it('does not count what was done after the test date', () => {
    const later = job({ completed_date: '2024-12-05' });
    expect(trainingBySite([later], [], TODAY).size).toBe(0);
  });

  it('ignores a declined job', () => {
    const declined = job({ stage: 'Archived', status: '2h Declined' });
    const { trainings, visits, met } = at([
      declined,
      job({ id: 2, completed_date: '2023-01-01' }),
    ]);
    expect(trainings[0]!.lastDone).toBe('2023-01-01');
    expect(visits.map((v) => v.jobNumber)).toEqual([2]);
    expect(met).toBe(false);
  });

  it('gives a planned visit its times, and nothing from the description', () => {
    const { visits } = at(
      [
        job({
          stage: 'Pending',
          completed_date: null,
          due_date: '2024-12-20',
          description: 'Warden training. Price $900. Call Pat.',
        }),
      ],
      [
        planned({
          blocks: [
            { start: '09:00', end: '11:00' },
            { start: '08:00', end: '09:00' },
          ],
        }),
      ]
    );
    expect(visits).toEqual([
      {
        jobNumber: 1,
        date: '2024-12-10',
        start: '08:00',
        end: '11:00',
        kind: 'Warden training',
        technician: 'Lee Fox',
        stage: 'Scheduled',
        dueDate: '2024-12-20',
        completedOn: null,
      },
    ]);
  });

  it('makes one visit of two people on one job', () => {
    const { visits } = at(
      [job({ stage: 'Progress', completed_date: null })],
      [
        planned({ date: '2024-12-11' }),
        planned(),
        planned({ staff: { name: 'Ash Low' } }),
      ]
    );
    expect(visits).toHaveLength(1);
    expect(visits[0]).toMatchObject({
      date: '2024-12-10',
      technician: 'Lee Fox, Ash Low',
    });
  });

  it('keeps a done visit with no schedule, without times', () => {
    expect(at([job()]).visits[0]).toMatchObject({
      date: '2024-06-01',
      start: null,
      end: null,
      technician: 'Not recorded',
      stage: 'Complete',
      dueDate: '2024-06-01',
      completedOn: '2024-06-01',
    });
  });

  it('leaves out open jobs nobody has booked', () => {
    const open = job({ stage: 'Pending', completed_date: null });
    expect(at([open]).visits).toEqual([]);
  });

  it('leaves out a job with no site', () => {
    expect(trainingBySite([job({ site: null })], [], TODAY).size).toBe(0);
  });
});
