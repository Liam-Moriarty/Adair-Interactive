import { describe, expect, it } from 'vitest';
import { mockSites } from '@/lib/data/mock-sites';
import {
  buildSiteDetail,
  type Tenant,
  type Warden,
} from '@/lib/data/site-detail';
import { buildSections } from '@/features/reports/logic';
import { withEdits } from './edits';
import {
  draftFromTenant,
  emptyTenantDraft,
  saveTenant,
  tenantFromDraft,
  validateTenant,
  withoutTenant,
  type TenantDraft,
} from './tenants';

const acme: Tenant = {
  id: 1,
  name: 'Acme',
  floors: [
    { level: 'Level 1', use: 'Office', location: null },
    { level: 'Level 3', use: 'Warehouse', location: 'North end' },
  ],
  firstName: 'Sam',
  lastName: 'Roe',
  email: 'sam@acme.example',
  phone: null,
  otherContacts: [{ name: 'Kim Lo', email: null, phone: '0400 000 001' }],
  username: null,
};
const warden = (id: number, tenancy: string | null, level: string | null) =>
  ({
    id,
    position: tenancy ? 'Warden' : 'Chief Warden',
    name: `Warden ${id}`,
    tenancy,
    level,
    phone: null,
    email: null,
    location: null,
    trainingLevel: null,
    trainedOn: null,
  }) satisfies Warden;

const site = { old: acme, tenants: [acme], wardens: [], usernames: [] };
const draft = draftFromTenant(acme);
const check = (changes: Partial<TenantDraft>, where = {}) =>
  validateTenant({ ...draft, ...changes }, { ...site, ...where });

describe('validateTenant', () => {
  it('accepts what is already there', () => {
    expect(check({})).toEqual({});
  });

  it('asks a new tenant for what is required, and nothing about a login', () => {
    expect(validateTenant(emptyTenantDraft(), { ...site, old: null })).toEqual({
      name: 'Enter a business name.',
      'floors.0.level': 'Choose a level or unit.',
      'floors.0.use': 'Choose what it is used as.',
      firstName: 'Enter a first name.',
      lastName: 'Enter a last name.',
      email: 'Enter an email address.',
    });
  });

  it('refuses a name another tenant has, since wardens go by it', () => {
    expect(check({ name: ' acme ' }, { old: null, tenants: [acme] }).name).toBe(
      'Another tenant here has this name.'
    );
  });

  it('takes each level once', () => {
    const [first] = draft.floors;
    expect(check({ floors: [first!, { ...first!, key: 9 }] })).toEqual({
      'floors.1.level': 'Level 1 is already listed.',
    });
  });

  it('keeps a level while wardens are on it', () => {
    const wardens = [
      warden(1, 'Acme', 'Level 3'),
      warden(2, 'Acme', 'Level 3'),
    ];
    const floors = draft.floors.slice(0, 1);
    expect(check({ floors }, { wardens }).floors).toBe(
      '2 wardens are on Level 3. Move or remove them first.'
    );
    expect(check({ floors }, { wardens: wardens.slice(1) }).floors).toBe(
      '1 warden is on Level 3. Move or remove them first.'
    );
    expect(
      check({ floors }, { wardens: [warden(1, 'Other', 'Level 3')] })
    ).toEqual({});
  });

  it('needs a username and password only to sign in', () => {
    expect(check({ canSignIn: true })).toEqual({
      username: 'Enter a username.',
      password: 'Enter a password.',
    });
    expect(
      check(
        { canSignIn: true, username: 'ACME', password: 'short' },
        { usernames: ['acme'] }
      )
    ).toEqual({
      username: 'Someone else has this username.',
      password: 'Use at least 12 characters.',
    });
  });

  it('lets someone who can sign in keep their password', () => {
    const old = { ...acme, username: 'acme' };
    expect(validateTenant(draftFromTenant(old), { ...site, old })).toEqual({});
  });

  it('checks other contacts, and ignores one left empty', () => {
    const blank = { key: 1, name: '', email: '', phone: '' };
    expect(check({ others: [blank] })).toEqual({});
    expect(
      check({ others: [blank, { ...blank, key: 2, email: 'x' }] })
    ).toEqual({
      'others.1.name': 'Enter a name.',
      'others.1.email': 'Enter an email address like name@company.com.',
    });
  });
});

describe('tenantFromDraft', () => {
  it('gives back the same tenant, without the password', () => {
    expect(tenantFromDraft({ ...draft, password: 'x' }, 1)).toEqual(acme);
  });

  it('drops the username when they can’t sign in', () => {
    const typed = { ...draft, username: 'acme' };
    expect(tenantFromDraft(typed, 1).username).toBeNull();
    expect(tenantFromDraft({ ...typed, canSignIn: true }, 1).username).toBe(
      'acme'
    );
  });
});

describe('a tenant and its wardens', () => {
  const wardens = [
    warden(1, null, null),
    warden(2, 'Acme', 'Level 1'),
    warden(3, 'Other', 'Level 1'),
  ];
  const tenants = [acme, { ...acme, id: 2, name: 'Other' }];

  it('keeps them together when the tenant is renamed', () => {
    const next = saveTenant({ tenants, wardens }, { ...acme, name: 'Apex' });
    expect(next.tenants.map((t) => t.name)).toEqual(['Apex', 'Other']);
    expect(next.wardens.map((w) => w.tenancy)).toEqual([null, 'Apex', 'Other']);
  });

  it('adds one that is new', () => {
    const next = saveTenant(
      { tenants, wardens },
      { ...acme, id: 3, name: 'C' }
    );
    expect(next.tenants).toHaveLength(3);
    expect(next.wardens).toEqual(wardens);
  });

  it('removes them together', () => {
    const next = withoutTenant({ tenants, wardens }, acme);
    expect(next.tenants.map((t) => t.id)).toEqual([2]);
    expect(next.wardens.map((w) => w.id)).toEqual([1, 3]);
  });

  it('shows a change in the Tenant List report', () => {
    const detail = buildSiteDetail(mockSites[0]!, new Date(2026, 11, 16));
    const edited = withEdits(detail, { [detail.site.id]: { tenants: [acme] } });
    const [section] = buildSections(['tenants'], [edited], [], '2026-12-16');
    expect(section!.rows.map((r) => r.cells)).toEqual([
      ['Acme', 'Level 1, Level 3', 'Sam Roe', '', 'sam@acme.example'],
    ]);
  });
});
