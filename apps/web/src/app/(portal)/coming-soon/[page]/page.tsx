import type { Metadata } from 'next';
import Link from 'next/link';
import { PageBar } from '@/features/portal/page-bar';
import { notFound } from 'next/navigation';
import { comingSoonTitle } from '@/features/portal/links';

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = comingSoonTitle((await params).page);
  return { title: `${title ?? 'Page not found'} · Adair Interactive` };
}

export default async function ComingSoonPage({ params }: Props) {
  const title = comingSoonTitle((await params).page);
  if (!title) notFound();
  return (
    <>
      <PageBar title={title} />
      <div className="pt-6 pb-12">
        <div className="mt-4 rounded-lg border border-border bg-surface px-6 py-8">
          <h2 className="font-display text-headline font-semibold">
            Coming soon
          </h2>
          <p className="mt-2 max-w-prose text-muted-foreground">
            This page isn&apos;t ready yet. If you need something now, call{' '}
            <a
              href="tel:1300213000"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              1300 213 000
            </a>
            .
          </p>
          <Link
            href="/sites"
            className="mt-4 inline-flex h-11 items-center rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
          >
            Go to Sites
          </Link>
        </div>
      </div>
    </>
  );
}
