import type { IsoDate } from './site-detail';

/** The signed-in person. The customer ID and email are Adair's to change; the
 * current portal shows them but has no field for them. */
export type Account = {
  customerId: string;
  role: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string | null;
  /** A data URL, or null to show initials. */
  photo: string | null;
  openedOn: IsoDate;
  updatedOn: IsoDate;
};

// Invented: sign-in isn't built, so everyone is this owner.
export const SAMPLE_ACCOUNT: Account = {
  customerId: '1042',
  role: 'Client owner',
  firstName: 'Robin',
  lastName: 'Hale',
  username: 'robin.hale',
  email: 'robin.hale@example.com',
  phone: '0491 570 006',
  photo: null,
  openedOn: '2021-02-08',
  updatedOn: '2026-11-03',
};

export async function getAccount(): Promise<Account> {
  return SAMPLE_ACCOUNT;
}
