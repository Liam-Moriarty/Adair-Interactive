import { describe, expect, it } from 'vitest';
import { mockSites } from '@/lib/data/mock-sites';
import { buildSiteDetail, type Warden } from '@/lib/data/site-detail';
import { buildSections } from '@/features/reports/logic';
import { withEdits } from './edits';
import {
  byTenancy,
  draftFromWarden,
  emptyWardenDraft,
  missingRoles,
  validateWarden,
  wardenFromDraft,
} from './wardens';

const TODAY = '2026-12-16';

const floorWarden: Warden = {
  id: 1,
  position: 'Floor Warden',
  name: 'Ann Lee',
  tenancy: 'Bluegum',
  level: 'Level 1',
  phone: null,
  email: null,
  location: null,
  trainingLevel: null,
  trainedOn: null,
};
const chief: Warden = {
  ...floorWarden,
  id: 2,
  position: 'Chief Warden',
  tenancy: null,
  level: null,
};
const draft = draftFromWarden(floorWarden);

describe('validateWarden', () => {
  it('asks for a position and a name', () => {
    expect(validateWarden(emptyWardenDraft(), TODAY)).toEqual({
      position: 'Choose a position.',
      name: 'Enter a name.',
    });
  });

  it('asks for a tenancy and level only from those who have one', () => {
    const blank = { ...draft, tenancy: '', level: '' };
    expect(validateWarden(blank, TODAY)).toEqual({
      tenancy: 'Choose a tenancy.',
      level: 'Choose a level or unit.',
    });
    expect(
      validateWarden({ ...blank, position: 'Communications Officer' }, TODAY)
    ).toEqual({});
  });

  it('checks the email and that training is not in the future', () => {
    expect(validateWarden({ ...draft, email: 'ann@' }, TODAY).email).toBe(
      'Enter an email address like name@company.com.'
    );
    expect(validateWarden({ ...draft, trainedOn: TODAY }, TODAY)).toEqual({});
    expect(
      validateWarden({ ...draft, trainedOn: '2026-12-17' }, TODAY).trainedOn
    ).toBe('Training can’t be in the future.');
  });
});

describe('wardenFromDraft', () => {
  it('keeps what was left empty as empty', () => {
    expect(wardenFromDraft({ ...draft, name: ' Ann Lee ' }, 1)).toEqual(
      floorWarden
    );
  });

  it('drops the tenancy when the role covers the whole building', () => {
    expect(
      wardenFromDraft({ ...draft, position: 'Chief Warden' }, 1)
    ).toMatchObject({ tenancy: null, level: null });
  });
});

describe('missingRoles', () => {
  it('names the whole-building roles nobody has', () => {
    expect(missingRoles([floorWarden, chief])).toEqual([
      'Deputy Chief Warden',
      'Communications Officer',
    ]);
  });
});

describe('byTenancy', () => {
  it('leaves out the management team and sorts by name, then role', () => {
    const area = { ...floorWarden, id: 3, position: 'Area Warden' } as const;
    const other = { ...floorWarden, id: 4, tenancy: 'Acacia' };
    expect(
      byTenancy([floorWarden, chief, area, other]).map(([t, list]) => [
        t,
        list.map((w) => w.id),
      ])
    ).toEqual([
      ['Acacia', [4]],
      ['Bluegum', [3, 1]],
    ]);
  });
});

describe('withEdits', () => {
  const detail = buildSiteDetail(mockSites[0]!, new Date(2026, 11, 16));

  it('puts changed wardens in the Warden List report', () => {
    const edited = withEdits(detail, {
      [detail.site.id]: { wardens: [chief] },
    });
    const [section] = buildSections(['wardens'], [edited], [], TODAY);
    expect(section!.rows.map((r) => r.cells)).toEqual([
      ['Chief Warden', 'Ann Lee', '', '', '', '', ''],
    ]);
  });

  it('leaves other sites as they are', () => {
    expect(withEdits(detail, { 1: { wardens: [] } }).wardens).toEqual(
      detail.wardens
    );
  });
});
