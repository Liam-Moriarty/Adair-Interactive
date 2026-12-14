import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export function PageHead({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 pt-6 pb-4">
      <h1 className="font-display text-display font-semibold">Sites</h1>
      {children}
    </div>
  );
}

const bar = 'block rounded-sm bg-muted';

/** Skeletons in the real shapes while the sites load. */
export function SitesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading sites">
      <PageHead />
      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-surface md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-3 px-5 py-4">
            <span className={`${bar} h-3 w-32`} />
            <span className={`${bar} h-7 w-24`} />
            <span className={`${bar} h-1.5 w-full`} />
          </div>
        ))}
      </div>
      <div className="my-4 flex gap-3">
        <span className={`${bar} h-10 w-80`} />
        <span className={`${bar} h-10 w-64`} />
      </div>
      <div className="sites-layout">
        <div className="hidden space-y-3 xl:block">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className={`${bar} h-4 w-full`} />
          ))}
        </div>
        <div className="rounded-lg border border-border bg-surface">
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className="space-y-2 border-b border-border px-4 py-4 last:border-b-0"
            >
              <span className={`${bar} h-4 w-2/3`} />
              <span className={`${bar} h-3 w-1/3`} />
            </div>
          ))}
        </div>
        <div className="hidden h-80 rounded-lg border border-border bg-surface lg:block" />
      </div>
    </div>
  );
}

export function SitesError() {
  return (
    <div>
      <PageHead />
      <div
        role="alert"
        className="flex flex-wrap items-center gap-3 rounded-md bg-critical-soft px-4 py-3 text-sm text-destructive"
      >
        <AlertCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
        We couldn&apos;t load your sites.
        <Link
          href="/sites"
          className="font-medium underline underline-offset-2"
        >
          Try again
        </Link>
      </div>
    </div>
  );
}

export function SitesEmpty() {
  return (
    <div>
      <PageHead />
      <div className="rounded-lg border border-border bg-surface px-6 py-8">
        <h2 className="font-display text-headline font-semibold">
          No sites yet
        </h2>
        <p className="mt-2 max-w-prose text-muted-foreground">
          Sites appear here once Adair has set them up for your company. If you
          expected to see some, call{' '}
          <a
            href="tel:1300213000"
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            1300 213 000
          </a>
          .
        </p>
      </div>
    </div>
  );
}

type NoResultsProps = {
  query: string;
  onClearSearch: () => void;
  onShowAll: () => void;
};

export function NoResults({ query, onClearSearch, onShowAll }: NoResultsProps) {
  return (
    <div className="rounded-lg border border-border bg-surface px-6 py-8">
      <h2 className="font-display text-headline font-semibold">
        No sites match
      </h2>
      {query && (
        <p className="mt-2 text-muted-foreground">
          Nothing matches &ldquo;{query}&rdquo; in this view.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {query && (
          <button
            type="button"
            onClick={onClearSearch}
            className="h-11 rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
          >
            Clear search
          </button>
        )}
        <button
          type="button"
          onClick={onShowAll}
          className="h-11 rounded-md px-3 text-sm font-medium text-primary hover:bg-muted md:h-10"
        >
          Show all sites
        </button>
      </div>
    </div>
  );
}
