import Link from 'next/link';
import { PageBar } from '@/features/portal/page-bar';

export default function SiteNotFound() {
  return (
    <>
      <PageBar title="Site not found" />
      <div className="pt-6 pb-12">
        <p className="mt-2 text-muted-foreground">
          There is no site with that ID in your portfolio.
        </p>
        <Link
          href="/sites"
          className="mt-4 inline-flex h-11 items-center text-sm font-medium text-primary hover:underline md:h-10"
        >
          Back to sites
        </Link>
      </div>
    </>
  );
}
