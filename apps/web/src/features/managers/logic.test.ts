import { describe, expect, it } from 'vitest';
import type { Manager } from '@/lib/data/types';
import {
  emptyDraft,
  filterManagers,
  permissionLabels,
  removeManager,
  restoreManager,
  toggle,
  validateManager,
  viewCounts,
  type ManagerDraft,
} from './logic';

const person = (over: Partial<Manager>): Manager => ({
  id: 1,
  firstName: 'Jane',
  lastName: 'Citizen',
  username: 'jcitizen',
  email: 'jcitizen@example.com',
  phone: null,
  siteIds: [8409],
  permissions: ['tenants-view'],
  loginEnabled: true,
  removedOn: null,
  ...over,
});

const people: Manager[] = [
  person({ id: 1 }),
  person({
    id: 2,
    firstName: 'Ann',
    lastName: 'Zhou',
    username: 'azhou',
    email: 'ann.z@example.com',
    loginEnabled: false,
  }),
  person({
    id: 3,
    firstName: 'Bo',
    lastName: 'Adams',
    username: 'badams',
    email: 'bo@example.com',
  }),
  person({
    id: 4,
    firstName: 'Cy',
    lastName: 'Brown',
    username: 'cbrown',
    email: 'cy@example.com',
    loginEnabled: false,
    removedOn: '2026-12-01',
  }),
];

describe('filterManagers', () => {
  it('matches name, username and email, ignoring case and outer spaces', () => {
    expect(filterManagers(people, 'all', ' JANE ').map((m) => m.id)).toEqual([
      1,
    ]);
    expect(filterManagers(people, 'all', 'azhou').map((m) => m.id)).toEqual([
      2,
    ]);
    expect(filterManagers(people, 'all', 'ann.z@').map((m) => m.id)).toEqual([
      2,
    ]);
    expect(filterManagers(people, 'all', 'bo adams').map((m) => m.id)).toEqual([
      3,
    ]);
  });

  it('shows removed managers only in Removed', () => {
    expect(filterManagers(people, 'all', '').map((m) => m.id)).not.toContain(4);
    expect(filterManagers(people, 'removed', '').map((m) => m.id)).toEqual([4]);
    expect(filterManagers(people, 'login-off', '').map((m) => m.id)).toEqual([
      2,
    ]);
  });

  it('sorts by last name, then first name', () => {
    expect(filterManagers(people, 'all', '').map((m) => m.lastName)).toEqual([
      'Adams',
      'Citizen',
      'Zhou',
    ]);
  });
});

describe('viewCounts', () => {
  it('counts each view', () => {
    expect(viewCounts(people)).toEqual({
      all: 3,
      'login-on': 2,
      'login-off': 1,
      removed: 1,
    });
  });
});

describe('permissionLabels', () => {
  it('names the ticked permissions as the form does, in form order', () => {
    expect(
      permissionLabels(['tenants-update', 'compliance-view', 'tenants-view'])
    ).toEqual([
      'View Site Compliance Snapshot',
      'View Site Tenants',
      'Update Site Tenant',
    ]);
  });
});

describe('toggle', () => {
  it('ticks the area’s View when an editing tick is added', () => {
    expect(toggle([], 'tenants-add', true).sort()).toEqual(
      ['tenants-add', 'tenants-view'].sort()
    );
  });

  it('clears the area when View is unticked', () => {
    expect(
      toggle(
        ['tenants-view', 'tenants-add', 'wardens-view'],
        'tenants-view',
        false
      )
    ).toEqual(['wardens-view']);
  });

  it('leaves View alone when another tick is removed', () => {
    expect(
      toggle(['tenants-view', 'tenants-add'], 'tenants-add', false)
    ).toEqual(['tenants-view']);
  });
});

describe('validateManager', () => {
  const valid: ManagerDraft = {
    ...emptyDraft(),
    firstName: 'Kim',
    lastName: 'Lee',
    email: 'kim@example.com',
    username: 'klee',
    password: 'a-long-password',
    siteIds: [8409],
    permissions: ['tenants-view'],
  };

  it('accepts a complete new manager', () => {
    expect(validateManager(valid, people, 'add', null)).toEqual({});
  });

  it('names every missing required field', () => {
    const errors = validateManager(emptyDraft(), people, 'add', null);
    expect(Object.keys(errors).sort()).toEqual(
      [
        'firstName',
        'lastName',
        'email',
        'username',
        'password',
        'siteIds',
        'permissions',
      ].sort()
    );
  });

  it('checks the email and the password length', () => {
    const errors = validateManager(
      { ...valid, email: 'kim@', password: 'short' },
      people,
      'add',
      null
    );
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it('refuses a username another manager has, ignoring case', () => {
    expect(
      validateManager({ ...valid, username: 'AZhou' }, people, 'add', null)
        .username
    ).toBeDefined();
  });

  it('lets a manager keep their own username and leave the password empty', () => {
    expect(
      validateManager(
        { ...valid, username: 'JCitizen', password: '' },
        people,
        'edit',
        1
      )
    ).toEqual({});
  });
});

describe('remove and restore', () => {
  it('removes with login off and today’s date', () => {
    const removed = removeManager(people[0]!, '2026-12-15');
    expect(removed).toMatchObject({
      loginEnabled: false,
      removedOn: '2026-12-15',
    });
  });

  it('restores with login still off', () => {
    const back = restoreManager(people[3]!);
    expect(back).toMatchObject({ loginEnabled: false, removedOn: null });
  });
});
