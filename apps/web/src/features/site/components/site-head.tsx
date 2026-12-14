import Link from 'next/link';
import { FileText } from 'lucide-react';
import type { Site } from '@/lib/data/types';
import { checksMet, siteState } from '@/features/sites/logic';
import { StateBadge } from '@/features/sites/components/marks';
import { fullAddress } from '@/features/sites/address';
import { BackToSites } from './back-to-sites';
import { SiteTabs } from './site-tabs';

/** The same on every tab: back link, the site, its state and the report. */
export function SiteHead({ site }: { site: Site }) {
  const met = checksMet(site);
  return (
    <div className="pt-4">
      <BackToSites />
      <div className="mt-2 flex flex-col gap-4 pb-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="font-display text-key text-muted-foreground uppercase">
            Site <span className="tabular-nums">{site.id}</span>
          </p>
          <h1 className="mt-1 font-display text-display font-semibold">
            {site.name}
          </h1>
          <p className="mt-1 text-muted-foreground">{fullAddress(site)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StateBadge state={siteState(site)} />
            {met !== null && (
              <span className="text-sm text-muted-foreground">
                {met} of 3 checks met
              </span>
            )}
          </div>
        </div>
        <Link
          href={`/sites/${site.id}/annual-report`}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
        >
          <FileText className="size-5" strokeWidth={1.75} aria-hidden="true" />
          Annual compliance report
        </Link>
      </div>
      <SiteTabs siteId={site.id} />
    </div>
  );
}
