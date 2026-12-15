import {
  PERMISSION_AREAS,
  PERMISSIONS,
  type PermissionKey,
} from '@/lib/data/permissions';
import type { Manager } from '@/lib/data/types';

export type ManagerView = 'all' | 'login-on' | 'login-off' | 'removed';

export const MANAGER_VIEWS: readonly ManagerView[] = [
  'all',
  'login-on',
  'login-off',
  'removed',
];

export const VIEW_LABELS: Record<ManagerView, string> = {
  all: 'All',
  'login-on': 'Login on',
  'login-off': 'Login off',
  removed: 'Removed',
};

export const fullName = (m: Pick<Manager, 'firstName' | 'lastName'>) =>
  `${m.firstName} ${m.lastName}`;

const normalise = (s: string) =>
  s.toLocaleLowerCase('en-AU').trim().replace(/\s+/g, ' ');

export function matchesSearch(m: Manager, query: string): boolean {
  const q = normalise(query);
  if (!q) return true;
  return [fullName(m), m.username, m.email].some((v) =>
    normalise(v).includes(q)
  );
}

export function inView(m: Manager, view: ManagerView): boolean {
  if (view === 'removed') return m.removedOn !== null;
  if (m.removedOn !== null) return false;
  if (view === 'login-on') return m.loginEnabled;
  if (view === 'login-off') return !m.loginEnabled;
  return true;
}

const collator = new Intl.Collator('en-AU', { sensitivity: 'base' });

export function filterManagers(
  managers: readonly Manager[],
  view: ManagerView,
  query: string
): Manager[] {
  return managers
    .filter((m) => inView(m, view) && matchesSearch(m, query))
    .sort(
      (a, b) =>
        collator.compare(a.lastName, b.lastName) ||
        collator.compare(a.firstName, b.firstName)
    );
}

export function viewCounts(
  managers: readonly Manager[]
): Record<ManagerView, number> {
  const counts = { all: 0, 'login-on': 0, 'login-off': 0, removed: 0 };
  for (const m of managers) {
    for (const view of MANAGER_VIEWS) if (inView(m, view)) counts[view] += 1;
  }
  return counts;
}

/** One line per area with any tick, in the form's order. */
export function permissionSummary(
  keys: readonly PermissionKey[]
): { area: string; verbs: string }[] {
  const ticked = new Set(keys);
  return PERMISSION_AREAS.flatMap((area) => {
    const verbs = PERMISSIONS.filter(
      (p) => p.area === area && ticked.has(p.key)
    ).map((p) => p.label.toLocaleLowerCase('en-AU'));
    return verbs.length ? [{ area, verbs: verbs.join(', ') }] : [];
  });
}

const byKey = new Map(PERMISSIONS.map((p) => [p.key as PermissionKey, p]));

/** The area's base reading tick: "view", or "view-list" where the area has
 * no plain "view" (Managers, Knowledge base). */
function baseOf(key: PermissionKey): PermissionKey {
  const area = byKey.get(key)!.area;
  const inArea = PERMISSIONS.filter((p) => p.area === area);
  return (inArea.find((p) => p.verb === 'view') ?? inArea[0]!).key;
}

/** Tick or untick one permission. Any other tick also ticks its area's View;
 * unticking View clears the area, since changing what you can't see makes no
 * sense (spec, "View follows edit"). */
export function toggle(
  keys: readonly PermissionKey[],
  key: PermissionKey,
  on: boolean
): PermissionKey[] {
  const base = baseOf(key);
  const area = byKey.get(key)!.area;
  const next = new Set(keys);
  if (on) {
    next.add(key);
    next.add(base);
  } else if (key === base) {
    for (const p of PERMISSIONS) if (p.area === area) next.delete(p.key);
  } else {
    next.delete(key);
  }
  return PERMISSIONS.map((p) => p.key as PermissionKey).filter((k) =>
    next.has(k)
  );
}

export type ManagerDraft = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
  /** Checked, then thrown away: never stored. */
  password: string;
  siteIds: number[];
  permissions: PermissionKey[];
  loginEnabled: boolean;
};

export type DraftErrors = Partial<Record<keyof ManagerDraft, string>>;

export const emptyDraft = (): ManagerDraft => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  username: '',
  password: '',
  siteIds: [],
  permissions: [],
  loginEnabled: true,
});

export const draftFrom = (m: Manager): ManagerDraft => ({
  firstName: m.firstName,
  lastName: m.lastName,
  email: m.email,
  phone: m.phone ?? '',
  username: m.username,
  password: '',
  siteIds: [...m.siteIds],
  permissions: [...m.permissions],
  loginEnabled: m.loginEnabled,
});

export const MIN_PASSWORD = 12;

export function validateManager(
  draft: ManagerDraft,
  others: readonly Manager[],
  mode: 'add' | 'edit',
  selfId: number | null
): DraftErrors {
  const errors: DraftErrors = {};
  const blank = (v: string) => v.trim() === '';
  if (blank(draft.firstName)) errors.firstName = 'Enter a first name.';
  if (blank(draft.lastName)) errors.lastName = 'Enter a last name.';
  if (blank(draft.email)) errors.email = 'Enter an email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
    errors.email = 'Enter an email address like name@company.com.';
  const username = normalise(draft.username);
  if (!username) errors.username = 'Enter a username.';
  else if (
    others.some((m) => m.id !== selfId && normalise(m.username) === username)
  )
    errors.username = 'Another manager has this username.';
  if (mode === 'add' && draft.password === '')
    errors.password = 'Enter a password.';
  else if (draft.password !== '' && draft.password.length < MIN_PASSWORD)
    errors.password = `Use at least ${MIN_PASSWORD} characters.`;
  if (draft.siteIds.length === 0) errors.siteIds = 'Choose at least one site.';
  if (draft.permissions.length === 0)
    errors.permissions = 'Tick at least one permission.';
  return errors;
}

/** The manager a valid draft describes. The password is left behind. */
export function managerFromDraft(draft: ManagerDraft, id: number): Manager {
  return {
    id,
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    email: draft.email.trim(),
    phone: draft.phone.trim() || null,
    username: draft.username.trim(),
    siteIds: [...draft.siteIds],
    permissions: [...draft.permissions],
    loginEnabled: draft.loginEnabled,
    removedOn: null,
  };
}

/** Soft delete: login off and the date, kept on record (owner, 15 Dec). */
export const removeManager = (m: Manager, today: string): Manager => ({
  ...m,
  loginEnabled: false,
  removedOn: today,
});

/** Back on the list with login still off; the owner turns it on in Edit. */
export const restoreManager = (m: Manager): Manager => ({
  ...m,
  loginEnabled: false,
  removedOn: null,
});
