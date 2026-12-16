import Link from 'next/link';
import { PageBar } from '@/features/portal/page-bar';

export default function ReportNotFound() {
  return (
    <>
      <PageBar title="Site not found" />
      <div className="pt-6 pb-12">
        <p className="mt-2 text-muted-foreground">
          There is no site with that ID in your portfolio, so there is no report
          to show.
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
