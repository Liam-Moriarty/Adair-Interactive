'use client';

import { useSearchParams } from 'next/navigation';

/**
 * The search part of the address as a page opens. The page's own copy can be
 * out of date: on Back, Next.js shows the page as it was first sent, from
 * before anything was typed. Null outside Next.js, as in a test.
 */
export function useAddress(): URLSearchParams | null {
  const params = useSearchParams();
  return params && new URLSearchParams(params.toString());
}
