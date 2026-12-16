import {
  WARDEN_POSITIONS,
  type IsoDate,
  type Warden,
  type WardenPosition,
} from '@/lib/data/site-detail';

/** The Emergency Management Team. They cover the whole building, so they have
 * no tenancy or level. */
export const TEAM_ROLES: readonly WardenPosition[] = [
  'Chief Warden',
  'Deputy Chief Warden',
  'Communications Officer',
];

export const inTeam = (position: WardenPosition) =>
  TEAM_ROLES.includes(position);

const byRole = (a: Warden, b: Warden) =>
  WARDEN_POSITIONS.indexOf(a.position) - WARDEN_POSITIONS.indexOf(b.position) ||
  a.name.localeCompare(b.name, 'en-AU');

export const teamOf = (wardens: readonly Warden[]) =>
  wardens.filter((w) => inTeam(w.position)).sort(byRole);

/** Everyone else, under their tenancy. */
export function byTenancy(wardens: readonly Warden[]): [string, Warden[]][] {
  const groups = new Map<string, Warden[]>();
  for (const w of wardens)
    if (w.tenancy !== null)
      groups.set(w.tenancy, [...(groups.get(w.tenancy) ?? []), w]);
  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b, 'en-AU'))
    .map(([tenancy, list]) => [tenancy, list.sort(byRole)]);
}

export const missingRoles = (wardens: readonly Warden[]) =>
  TEAM_ROLES.filter((role) => !wardens.some((w) => w.position === role));

export type WardenDraft = {
  position: WardenPosition | '';
  name: string;
  tenancy: string;
  level: string;
  phone: string;
  email: string;
  location: string;
  trainingLevel: NonNullable<Warden['trainingLevel']> | '';
  trainedOn: string;
};
export type WardenErrors = Partial<Record<keyof WardenDraft, string>>;

export const emptyWardenDraft = (): WardenDraft => ({
  position: '',
  name: '',
  tenancy: '',
  level: '',
  phone: '',
  email: '',
  location: '',
  trainingLevel: '',
  trainedOn: '',
});

export const draftFromWarden = (w: Warden): WardenDraft => ({
  position: w.position,
  name: w.name,
  tenancy: w.tenancy ?? '',
  level: w.level ?? '',
  phone: w.phone ?? '',
  email: w.email ?? '',
  location: w.location ?? '',
  trainingLevel: w.trainingLevel ?? '',
  trainedOn: w.trainedOn ?? '',
});

export const needsTenancy = (position: WardenDraft['position']) =>
  position !== '' && !inTeam(position);

export function validateWarden(
  draft: WardenDraft,
  today: IsoDate
): WardenErrors {
  const errors: WardenErrors = {};
  if (!draft.position) errors.position = 'Choose a position.';
  if (!draft.name.trim()) errors.name = 'Enter a name.';
  if (needsTenancy(draft.position)) {
    if (!draft.tenancy) errors.tenancy = 'Choose a tenancy.';
    if (!draft.level) errors.level = 'Choose a level or unit.';
  }
  const email = draft.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = 'Enter an email address like name@company.com.';
  if (draft.trainedOn > today)
    errors.trainedOn = 'Training can’t be in the future.';
  return errors;
}

/** The warden a valid draft describes. */
export function wardenFromDraft(draft: WardenDraft, id: number): Warden {
  const placed = needsTenancy(draft.position);
  return {
    id,
    position: draft.position as WardenPosition,
    name: draft.name.trim(),
    tenancy: placed ? draft.tenancy : null,
    level: placed ? draft.level : null,
    phone: draft.phone.trim() || null,
    email: draft.email.trim() || null,
    location: draft.location.trim() || null,
    trainingLevel: draft.trainingLevel || null,
    trainedOn: draft.trainedOn || null,
  };
}
