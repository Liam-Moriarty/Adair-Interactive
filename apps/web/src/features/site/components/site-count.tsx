'use client';

import { useSiteEdits } from '../edits';
import { levelsOf } from '../tenants';

/** How many of something a site has, with this session's changes. */
export function SiteCount({
  siteId,
  of,
  initial,
}: {
  siteId: number;
  of: 'wardens' | 'tenants' | 'tenantedLevels';
  initial: number;
}) {
  const { wardens, tenants } = useSiteEdits().edits[siteId] ?? {};
  const changed = {
    wardens: wardens?.length,
    tenants: tenants?.length,
    tenantedLevels: tenants && new Set(tenants.flatMap(levelsOf)).size,
  }[of];
  return changed ?? initial;
}
