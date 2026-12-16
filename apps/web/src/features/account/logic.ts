import type { Account } from '@/lib/data/account';
import { MIN_PASSWORD } from '@/features/managers/logic';

export type Details = {
  firstName: string;
  lastName: string;
  phone: string;
  username: string;
};
export type DetailErrors = Partial<Record<keyof Details, string>>;

export const initials = (a: Pick<Account, 'firstName' | 'lastName'>) =>
  `${a.firstName.charAt(0)}${a.lastName.charAt(0)}`.toUpperCase();

const key = (username: string) => username.trim().toLowerCase();

export function validateDetails(
  details: Details,
  otherUsernames: readonly string[]
): DetailErrors {
  const errors: DetailErrors = {};
  if (!details.firstName.trim()) errors.firstName = 'Enter your first name.';
  if (!details.lastName.trim()) errors.lastName = 'Enter your last name.';
  const username = key(details.username);
  if (!username) errors.username = 'Enter a username.';
  else if (otherUsernames.some((u) => key(u) === username))
    errors.username = 'Someone else has this username.';
  return errors;
}

export type PasswordChange = { current: string; next: string; confirm: string };
export type PasswordErrors = Partial<Record<keyof PasswordChange, string>>;

/** The current portal's rules, with the length the manager form asks for. */
export const passwordRules = (password: string) => [
  {
    label: `At least ${MIN_PASSWORD} characters`,
    met: password.length >= MIN_PASSWORD,
  },
  { label: 'A lowercase letter', met: /\p{Ll}/u.test(password) },
  { label: 'An uppercase letter', met: /\p{Lu}/u.test(password) },
  { label: 'A number', met: /\d/.test(password) },
];

export function validatePassword({
  current,
  next,
  confirm,
}: PasswordChange): PasswordErrors {
  const errors: PasswordErrors = {};
  if (!current) errors.current = 'Enter your current password.';
  if (passwordRules(next).some((r) => !r.met))
    errors.next = 'Meet every rule below.';
  else if (next === current)
    errors.next = 'Choose one that is different from your current password.';
  if (!confirm) errors.confirm = 'Type the new password again.';
  else if (confirm !== next)
    errors.confirm = 'This does not match the new password.';
  return errors;
}

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_MB = 5;

/** Why a photo can't be used, or null when it can. */
export function checkPhoto(file: Pick<File, 'type' | 'size'>): string | null {
  if (!PHOTO_TYPES.includes(file.type))
    return 'Choose a JPG, PNG or WebP photo.';
  if (file.size > MAX_PHOTO_MB * 1024 * 1024)
    return `That photo is larger than ${MAX_PHOTO_MB} MB. Choose a smaller one.`;
  return null;
}
