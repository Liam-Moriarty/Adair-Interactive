import { cache } from 'react';
import { getSiteDetail } from '@/lib/data/sites';

/** One lookup per request, shared by the site layout and its tab pages. */
export const loadSiteDetail = cache(async (id: string) =>
  /^\d+$/.test(id) ? getSiteDetail(Number(id)) : undefined
);
