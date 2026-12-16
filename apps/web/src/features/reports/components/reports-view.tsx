'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { PageBar } from '@/features/portal/page-bar';
import { formatDate } from '@/features/site/format';
import { SearchField } from '@/features/sites/components/toolbar';
import { filterReports, typeNames } from '../logic';
import { useReports } from '../store';

const count = (n: number, word: string) =>
  `${n} ${n === 1 ? word : `${word}s`}`;

export function ReportsView({ initialQuery }: { initialQuery: string }) {
  const { reports, notice } = useReports();
  const [query, setQuery] = useState(initialQuery);
  const [shown, setShown] = useState('');
  const visible = filterReports(reports, query);

  // Keep the search in the address, so it survives a reload or a bookmark.
  useEffect(() => {
    const search = query ? `?${new URLSearchParams({ q: query })}` : '';
    if (window.location.search !== search)
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${search}`
      );
  }, [query]);

  // Filled a moment after the page appears: screen readers announce a change
  // to the status line, not words it already had.
  useEffect(() => {
    if (!notice) return;
    const fill = setTimeout(() => setShown(notice), 60);
    return () => clearTimeout(fill);
  }, [notice]);

  return (
    <>
      <PageBar
        title="Reports"
        subtitle={
          <p className="md:truncate">
            {query.trim()
              ? `Showing ${visible.length} of ${count(reports.length, 'report')}`
              : count(reports.length, 'report')}
          </p>
        }
        search={
          reports.length > 0 ? (
            <SearchField
              value={query}
              onChange={setQuery}
              label="Search reports"
              placeholder="Report title"
            />
          ) : undefined
        }
      />
      <div className="pt-6 pb-12">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <p
            role="status"
            className="min-w-0 flex-1 text-sm font-medium wrap-break-word text-positive"
          >
            {shown}
          </p>
          <Link
            href="/reports/new"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
          >
            <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            New report
          </Link>
        </div>

        {reports.length === 0 ? (
          <Message title="No reports yet">
            <p className="mt-2 max-w-prose text-muted-foreground">
              Make one list for many sites: wardens, tenants, training dates or
              compliance.
            </p>
          </Message>
        ) : visible.length === 0 ? (
          <Message title="No reports match">
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 h-11 rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
            >
              Clear search
            </button>
          </Message>
        ) : (
          <ul
            aria-label="Reports"
            className="overflow-hidden rounded-lg border border-border bg-surface"
          >
            {visible.map((r) => (
              <li
                key={r.id}
                className="relative flex flex-col gap-1 border-b border-border px-4 py-3 last:border-b-0 hover:bg-background md:flex-row md:items-center md:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/reports/${r.id}`}
                    className="font-medium wrap-break-word after:absolute after:inset-0 hover:underline"
                  >
                    {r.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {typeNames(r.types).join(', ')}
                  </p>
                </div>
                <p className="flex gap-4 text-sm text-muted-foreground tabular-nums md:gap-6">
                  <span className="md:w-20 md:text-right">
                    {count(r.siteIds.length, 'site')}
                  </span>
                  <span className="md:w-24 md:text-right">
                    {formatDate(r.createdOn)}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function Message({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface px-6 py-8">
      <h2 className="font-display text-headline font-semibold">{title}</h2>
      {children}
    </div>
  );
}
