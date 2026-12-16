'use client';

import Link from 'next/link';
import { PageBar } from '@/features/portal/page-bar';

export default function SiteError({ retry }: { retry: () => void }) {
  return (
    <>
      <PageBar title="We couldn’t load this page" />
      <div className="pt-6 pb-12">
        <p className="mt-2 text-muted-foreground">
          Something went wrong on our side. Try again, or go back to your sites.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={retry}
            className="inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 md:h-10"
          >
            Try again
          </button>
          <Link
            href="/sites"
            className="inline-flex h-11 items-center text-sm font-medium text-primary hover:underline md:h-10"
          >
            Back to sites
          </Link>
        </div>
      </div>
    </>
  );
}
