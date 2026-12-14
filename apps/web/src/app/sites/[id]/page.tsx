import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getSite } from '@/lib/data/sites';
import {
  CheckLines,
  fullAddress,
} from '@/features/sites/components/site-panel';

type SitePageProps = { params: Promise<{ id: string }> };

async function loadSite(params: SitePageProps['params']) {
  const { id } = await params;
  return /^\d+$/.test(id) ? getSite(Number(id)) : undefined;
}

export async function generateMetadata({
  params,
}: SitePageProps): Promise<Metadata> {
  const site = await loadSite(params);
  return { title: `${site?.name ?? 'Site not found'} · Adair Interactive` };
}

// Stands in for the site page, which is the next screen to be built.
export default async function SitePage({ params }: SitePageProps) {
  const site = await loadSite(params);
  if (!site) notFound();

  return (
    <div className="max-w-2xl pt-6 pb-12">
      <Link
        href={`/sites?site=${site.id}`}
        className="-ml-2 inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Back to sites
      </Link>
      <p className="mt-4 font-display text-key text-muted-foreground uppercase">
        Site <span className="tabular-nums">{site.id}</span>
      </p>
      <h1 className="mt-1 font-display text-display font-semibold">
        {site.name}
      </h1>
      <p className="mt-1 text-muted-foreground">{fullAddress(site)}</p>
      <CheckLines site={site} />
      <p className="mt-8 text-sm text-muted-foreground">
        The site page is the next screen to be built.
      </p>
    </div>
  );
}
