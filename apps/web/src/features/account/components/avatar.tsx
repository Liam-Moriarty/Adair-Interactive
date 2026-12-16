import type { Account } from '@/lib/data/account';
import { initials } from '../logic';

/** The person's photo in a circle, or their initials. Decorative: their name
 * is always beside it. */
export function Avatar({
  account,
  className,
  onError,
}: {
  account: Account;
  /** The circle's size, and its text size for initials. */
  className: string;
  onError?: () => void;
}) {
  if (account.photo)
    return (
      // A data URL from this session: next/image has nothing to resize.
      <img
        src={account.photo}
        alt=""
        onError={onError}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    );
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground ${className}`}
    >
      {initials(account)}
    </span>
  );
}
