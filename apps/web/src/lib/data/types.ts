import type { PermissionKey } from './permissions';

export type CheckKey = 'diagram' | 'manual' | 'training';

export type CheckStatus = 'met' | 'missing';

export const CHECK_KEYS: readonly CheckKey[] = [
  'diagram',
  'manual',
  'training',
];

export type Site = {
  id: number;
  name: string;
  address: {
    street: string;
    suburb: string;
    state: string;
    postcode: string;
    country: string;
  };
  /** null when the site has no compliance data. */
  checks: Record<CheckKey, CheckStatus> | null;
  managers: string[];
};

/** A person the client owner lets sign in. No password is ever kept here. */
export type Manager = {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string | null;
  siteIds: number[];
  permissions: PermissionKey[];
  loginEnabled: boolean;
  /** YYYY-MM-DD when removed (soft delete); null while active. */
  removedOn: string | null;
};
