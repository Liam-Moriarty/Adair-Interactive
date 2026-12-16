'use client';

import { useSiteEdits } from '../edits';

/** How many wardens a site has, with this session's changes. */
export function WardenCount({
  siteId,
  initial,
}: {
  siteId: number;
  initial: number;
}) {
  const { edits } = useSiteEdits();
  return edits[siteId]?.wardens.length ?? initial;
}
