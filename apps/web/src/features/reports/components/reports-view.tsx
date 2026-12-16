'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { SampleMark } from '@/features/portal/data-mode';
import { useAddress } from '@/features/portal/use-address';
import { PageBar } from '@/features/portal/page-bar';
import { formatDate } from '@/features/site/format';
import { SearchField } from '@/features/sites/components/toolbar';
import { filterReports, typeNames } from '../logic';
import { useReports } from '../store';
import { ReportActions } from './report-actions';

const count = (n: number, word: string) =>
  `${n} ${n === 1 ? word : `${word}s`}`;

export function ReportsView({ initialQuery }: { initialQuery: string }) {
  const { reports, notice } = useReports();
  const address = useAddress();
  const [query, setQuery] = useState(address?.get('q') ?? initialQuery);
  const [shown, setShown] = useState('');
  const statusRef = useRef<HTMLParagraphElement>(null);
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

  // Emptied, then filled a moment later: screen readers announce a change to
  // the status line, not words it already had. Focus goes to it too, since
  // what was pressed is gone with the report.
  useEffect(() => {
    if (!notice) return;
    const empty = setTimeout(() => setShown(''), 0);
    const fill = setTimeout(() => {
      setShown(notice.text);
      statusRef.current?.focus();
    }, 60);
    return () => {
      clearTimeout(empty);
      clearTimeout(fill);
    };
  }, [notice]);

  return (
    <>
      <PageBar
        title="Reports"
        subtitle={
          <p className="md:truncate">
            {query.trim()
              ? `Showing ${visible.length} of ${count(reports.length, 'report')}`
              : count(reports.length, 'report')}{' '}
            <SampleMark />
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
            ref={statusRef}
            role="status"
            tabIndex={-1}
            className="min-w-0 flex-1 focus:outline-none text-sm font-medium wrap-break-word text-positive"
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
                <div className="min-w-0 flex-1 pr-12 md:pr-0">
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
                {/* Above the row's link, which covers the whole row. */}
                <div className="absolute top-1.5 right-1.5 z-10 md:static md:-mx-2">
                  <ReportActions report={r} />
                </div>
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
