'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { ArrowLeft } from 'lucide-react';

/** Where the Sites list keeps its last address (view, search, site). */
export const SITES_ADDRESS_KEY = 'adair:sites-address';

const readStored = () => {
  try {
    return window.sessionStorage.getItem(SITES_ADDRESS_KEY) ?? '';
  } catch {
    return '';
  }
};

/** Returns to the Sites list as the person left it; from a bookmark, to the
 * plain list. */
export function BackToSites() {
  const search = useSyncExternalStore(
    () => () => {},
    readStored,
    () => ''
  );
  return (
    <Link
      href={`/sites${search}`}
      className="-ml-2 inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted md:h-10"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      Back to Sites
    </Link>
  );
}
