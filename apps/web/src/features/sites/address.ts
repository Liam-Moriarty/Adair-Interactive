import type { Site } from '@/lib/data/types';

/** "Street, Suburb STATE 2000", for any page, server or client. */
export function fullAddress(site: Site): string {
  const { street, suburb, state, postcode } = site.address;
  return [street.replace(/\n/g, ', '), `${suburb} ${state} ${postcode}`.trim()]
    .filter(Boolean)
    .join(', ');
}
