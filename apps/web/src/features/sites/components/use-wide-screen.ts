'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(min-width: 1024px)';

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const isWide = () =>
  typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches;

/** True from 1024px, where the site panel sits beside the list. Null on the
 * server and during hydration, when the width is not known yet, so neither
 * the wide nor the narrow-only layout is guessed. */
export function useWideScreen(): boolean | null {
  return useSyncExternalStore<boolean | null>(subscribe, isWide, () => null);
}
