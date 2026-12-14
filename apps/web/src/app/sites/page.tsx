import type { Metadata } from 'next';
import { getSites } from '@/lib/data/sites';
import type { Site } from '@/lib/data/types';
import { SitesView } from '@/features/sites/components/sites-view';
import {
  SitesEmpty,
  SitesError,
  SitesSkeleton,
} from '@/features/sites/components/sites-states';
import { parseSitesUrl } from '@/features/sites/url-state';

export const metadata: Metadata = {
  title: 'Sites · Adair Interactive',
};

type SitesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SitesPage({ searchParams }: SitesPageProps) {
  const raw = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') params.set(key, value);
  }

  // ?simulate=loading|error|empty shows those states in the prototype.
  const simulate = params.get('simulate');
  if (simulate === 'loading') return <SitesSkeleton />;
  if (simulate === 'error') return <SitesError />;

  let sites: Site[];
  try {
    sites = simulate === 'empty' ? [] : await getSites();
  } catch {
    return <SitesError />;
  }
  if (sites.length === 0) return <SitesEmpty />;

  return <SitesView sites={sites} initial={parseSitesUrl(params)} />;
}
