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
