import Link from 'next/link';

export default function ReportNotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="font-display text-display font-semibold">
        Site not found
      </h1>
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
    </main>
  );
}
