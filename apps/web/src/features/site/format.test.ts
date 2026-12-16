import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SiteDocument, Visit } from '@/lib/data/site-detail';
import {
  describeDocument,
  describeTraining,
  formatDate,
  groupDocuments,
  nextVisit,
  todayIso,
} from './format';

const TODAY = '2026-12-15';

describe('formatDate', () => {
  it('writes day, short month and year', () => {
    expect(formatDate('2029-09-05')).toBe('05 Sep 2029');
    expect(formatDate('2026-12-15')).toBe('15 Dec 2026');
  });
});

describe('describeDocument', () => {
  const doc = (validUntil: string) => ({
    kind: 'diagram' as const,
    fileName: 'x',
    uploadedOn: '2024-01-01',
    validUntil,
  });

  it('says until when a current file is valid', () => {
    expect(describeDocument(doc('2029-09-05'), 'diagram', TODAY)).toBe(
      'Valid until 05 Sep 2029'
    );
  });

  it('counts a file valid until today as still valid', () => {
    expect(describeDocument(doc(TODAY), 'diagram', TODAY)).toBe(
      'Valid until 15 Dec 2026'
    );
  });

  it('says when an old file expired', () => {
    expect(describeDocument(doc('2024-09-05'), 'manual', TODAY)).toBe(
      'Expired 05 Sep 2024'
    );
  });

  it('says when there is no file', () => {
    expect(describeDocument(undefined, 'diagram', TODAY)).toBe(
      'No diagram on record'
    );
    expect(describeDocument(undefined, 'manual', TODAY)).toBe(
      'No manual on record'
    );
  });
});

describe('describeTraining', () => {
  it('gives the last and next dates', () => {
    expect(
      describeTraining(
        {
          kind: 'training',
          lastDone: '2025-11-24',
          frequency: 'Semi annually',
          nextDue: '2026-05-24',
        },
        'training'
      )
    ).toBe('Last done 24 Nov 2025 · next due 24 May 2026');
  });

  it('says when there is none on record', () => {
    expect(describeTraining(undefined, 'exercise')).toBe(
      'No exercise on record'
    );
    expect(
      describeTraining(
        {
          kind: 'training',
          lastDone: null,
          frequency: 'Annually',
          nextDue: null,
        },
        'training'
      )
    ).toBe('No training on record');
  });
});

describe('groupDocuments', () => {
  it('groups by folder, newest folder first, newest file first', () => {
    const d = (folder: string, name: string, date: string): SiteDocument => ({
      folder,
      name,
      date,
      sizeKb: 1,
    });
    const groups = groupDocuments([
      d('2024', 'a', '2024-03-01'),
      d('Training records 2025', 'b', '2025-02-01'),
      d('2024', 'c', '2024-09-01'),
    ]);
    expect(groups.map((g) => g.folder)).toEqual([
      'Training records 2025',
      '2024',
    ]);
    expect(groups[1]!.files.map((f) => f.name)).toEqual(['c', 'a']);
  });
});

describe('nextVisit', () => {
  const v = (date: string, stage: Visit['stage']): Visit => ({
    jobNumber: 1,
    date,
    start: '08:00',
    end: '09:00',
    kind: 'Warden training',
    technician: 'x',
    stage,
    dueDate: date,
    completedOn: null,
  });

  it('picks the soonest visit from today on', () => {
    const visits = [
      v('2027-02-01', 'Scheduled'),
      v('2026-12-20', 'Scheduled'),
      v('2026-01-01', 'Complete'),
    ];
    expect(nextVisit(visits, TODAY)?.date).toBe('2026-12-20');
  });

  it('includes a visit today', () => {
    expect(nextVisit([v(TODAY, 'Scheduled')], TODAY)?.date).toBe(TODAY);
  });

  it('gives nothing when none is booked', () => {
    expect(nextVisit([v('2026-01-01', 'Complete')], TODAY)).toBeUndefined();
  });
});

describe('todayIso', () => {
  it('uses the date in Sydney, not the server clock', async () => {
    const { todayIso } = await import('./format');
    // 20:00 UTC on 14 Dec is 07:00 on 15 Dec in Sydney (summer time).
    expect(todayIso(new Date('2026-12-14T20:00:00Z'))).toBe('2026-12-15');
    expect(todayIso(new Date('2026-12-15T05:00:00Z'))).toBe('2026-12-15');
    // 14:30 UTC on 14 Dec is 01:30 on 15 Dec in Sydney but 22:30 on 14 Dec here.
    expect(todayIso(new Date('2026-12-14T14:30:00Z'))).toBe('2026-12-15');
  });
});

describe('todayIso with a test date', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('uses the test date only when no moment is given', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_TEST_DATE', '2024-11-30');
    expect(todayIso()).toBe('2024-11-30');
    expect(todayIso(new Date('2026-12-17T03:00:00Z'))).toBe('2026-12-17');
  });

  it('ignores a test date in a build', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_TEST_DATE', '2024-11-30');
    expect(todayIso()).toBe(todayIso(new Date()));
  });

  it('ignores a test date that is not a date', () => {
    vi.stubEnv('NODE_ENV', 'development');
    const real = todayIso(new Date());
    for (const bad of ['soon', '2024-13-45', '']) {
      vi.stubEnv('NEXT_PUBLIC_TEST_DATE', bad);
      expect(todayIso()).toBe(real);
    }
  });
});
