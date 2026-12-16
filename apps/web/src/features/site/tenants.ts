import type { Tenant, TenantUse, Warden } from '@/lib/data/site-detail';
import { MIN_PASSWORD } from '@/features/managers/logic';

export const levelsOf = (t: Pick<Tenant, 'floors'>) =>
  t.floors.map((f) => f.level);

export const contactName = (t: Pick<Tenant, 'firstName' | 'lastName'>) =>
  `${t.firstName} ${t.lastName}`;

/** The current portal's limit. */
export const MAX_OTHER_CONTACTS = 3;

/** key tells rows apart while they are added and removed. */
export type FloorDraft = {
  key: number;
  level: string;
  use: TenantUse | '';
  location: string;
};
export type ContactDraft = {
  key: number;
  name: string;
  email: string;
  phone: string;
};
export type TenantDraft = {
  name: string;
  floors: FloorDraft[];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  others: ContactDraft[];
  canSignIn: boolean;
  username: string;
  /** Checked, then thrown away: never stored. */
  password: string;
};
/** By field, such as "name" or "floors.0.level". */
export type TenantErrors = Record<string, string>;

export const emptyFloor = (key: number): FloorDraft => ({
  key,
  level: '',
  use: '',
  location: '',
});
export const emptyContact = (key: number): ContactDraft => ({
  key,
  name: '',
  email: '',
  phone: '',
});

export const emptyTenantDraft = (): TenantDraft => ({
  name: '',
  floors: [emptyFloor(0)],
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  others: [],
  canSignIn: false,
  username: '',
  password: '',
});

export const draftFromTenant = (t: Tenant): TenantDraft => ({
  name: t.name,
  floors: t.floors.map((f, key) => ({ ...f, key, location: f.location ?? '' })),
  firstName: t.firstName,
  lastName: t.lastName,
  email: t.email,
  phone: t.phone ?? '',
  others: t.otherContacts.map((c, key) => ({
    key,
    name: c.name,
    email: c.email ?? '',
    phone: c.phone ?? '',
  })),
  canSignIn: t.username !== null,
  username: t.username ?? '',
  password: '',
});

const same = (a: string, b: string) =>
  a.trim().toLocaleLowerCase('en-AU') === b.trim().toLocaleLowerCase('en-AU');
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
const EMAIL_LIKE = 'Enter an email address like name@company.com.';
const isBlank = (c: ContactDraft) =>
  !c.name.trim() && !c.email.trim() && !c.phone.trim();

export function validateTenant(
  draft: TenantDraft,
  {
    old,
    tenants,
    wardens,
    usernames,
  }: {
    /** The tenant being changed, or null for a new one. */
    old: Tenant | null;
    tenants: readonly Tenant[];
    wardens: readonly Warden[];
    /** Every username in use, apart from this tenant's own. */
    usernames: readonly string[];
  }
): TenantErrors {
  const errors: TenantErrors = {};

  if (!draft.name.trim()) errors.name = 'Enter a business name.';
  else if (tenants.some((t) => t.id !== old?.id && same(t.name, draft.name)))
    errors.name = 'Another tenant here has this name.';

  draft.floors.forEach((floor, i) => {
    if (!floor.level) errors[`floors.${i}.level`] = 'Choose a level or unit.';
    else if (draft.floors.findIndex((f) => f.level === floor.level) < i)
      errors[`floors.${i}.level`] = `${floor.level} is already listed.`;
    if (!floor.use) errors[`floors.${i}.use`] = 'Choose what it is used as.';
  });

  // A warden can't be left on a level their tenant no longer has.
  for (const level of old ? levelsOf(old) : []) {
    if (draft.floors.some((f) => f.level === level)) continue;
    const n = wardens.filter(
      (w) => w.tenancy === old?.name && w.level === level
    ).length;
    if (n > 0)
      errors.floors = `${n} ${n === 1 ? 'warden is' : 'wardens are'} on ${level}. Move or remove them first.`;
  }

  if (!draft.firstName.trim()) errors.firstName = 'Enter a first name.';
  if (!draft.lastName.trim()) errors.lastName = 'Enter a last name.';
  if (!draft.email.trim()) errors.email = 'Enter an email address.';
  else if (!isEmail(draft.email)) errors.email = EMAIL_LIKE;

  draft.others.forEach((c, i) => {
    if (isBlank(c)) return;
    if (!c.name.trim()) errors[`others.${i}.name`] = 'Enter a name.';
    if (c.email.trim() && !isEmail(c.email))
      errors[`others.${i}.email`] = EMAIL_LIKE;
  });

  if (draft.canSignIn) {
    if (!draft.username.trim()) errors.username = 'Enter a username.';
    else if (usernames.some((u) => same(u, draft.username)))
      errors.username = 'Someone else has this username.';
    const hasPassword = old !== null && old.username !== null;
    if (!draft.password) {
      if (!hasPassword) errors.password = 'Enter a password.';
    } else if (draft.password.length < MIN_PASSWORD)
      errors.password = `Use at least ${MIN_PASSWORD} characters.`;
  }
  return errors;
}

/** The tenant a valid draft describes. The password is left behind. */
export const tenantFromDraft = (draft: TenantDraft, id: number): Tenant => ({
  id,
  name: draft.name.trim(),
  floors: draft.floors.map((f) => ({
    level: f.level,
    use: f.use as TenantUse,
    location: f.location.trim() || null,
  })),
  firstName: draft.firstName.trim(),
  lastName: draft.lastName.trim(),
  email: draft.email.trim(),
  phone: draft.phone.trim() || null,
  otherContacts: draft.others
    .filter((c) => !isBlank(c))
    .map((c) => ({
      name: c.name.trim(),
      email: c.email.trim() || null,
      phone: c.phone.trim() || null,
    })),
  username: draft.canSignIn ? draft.username.trim() : null,
});

type People = { tenants: readonly Tenant[]; wardens: readonly Warden[] };
type ChangedPeople = { tenants: Tenant[]; wardens: Warden[] };

/** Adds a tenant, or replaces the one with its id. Wardens go by their
 * tenant's name, so they follow a new one. */
export function saveTenant(
  { tenants, wardens }: People,
  saved: Tenant
): ChangedPeople {
  const old = tenants.find((t) => t.id === saved.id);
  if (!old) return { tenants: [...tenants, saved], wardens: [...wardens] };
  return {
    tenants: tenants.map((t) => (t.id === saved.id ? saved : t)),
    wardens: wardens.map((w) =>
      w.tenancy === old.name ? { ...w, tenancy: saved.name } : w
    ),
  };
}

export const wardensOf = (wardens: readonly Warden[], tenant: Tenant) =>
  wardens.filter((w) => w.tenancy === tenant.name);

/** Removes a tenant and its wardens, who would have nowhere to belong. */
export const withoutTenant = (
  { tenants, wardens }: People,
  tenant: Tenant
): ChangedPeople => ({
  tenants: tenants.filter((t) => t.id !== tenant.id),
  wardens: wardens.filter((w) => w.tenancy !== tenant.name),
});
