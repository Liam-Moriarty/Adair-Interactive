'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { downloadCsv, downloadName, withTestNote } from '@/lib/csv';
import type { Report } from '@/lib/data/reports';
import type { SiteDetail } from '@/lib/data/site-detail';
import { useManagers } from '@/features/managers/store';
import { PageBar } from '@/features/portal/page-bar';
import { PrintButton } from '@/features/site/components/print-button';
import { useUat } from '@/features/portal/data-mode';
import { useSiteEdits, withEdits } from '@/features/site/edits';
import { formatDate, todayIso } from '@/features/site/format';
import { buildSections, reportCsv, reportFileName } from '../logic';
import { loadReportSites } from '../export';
import { useReports } from '../store';
import { DELETE_REPORT } from './delete-words';
import { BackToReports } from './report-form';
import { ReportSectionTable } from './report-section';

export function ReportView({
  id,
  printOnOpen = false,
}: {
  id: number;
  /** Opens the print window once, when the contents are ready. */
  printOnOpen?: boolean;
}) {
  const { reports, remove, clearNotice } = useReports();
  const router = useRouter();
  const report = reports.find((r) => r.id === id);
  // So "not found" doesn't flash on the way back to the list.
  const [deleted, setDeleted] = useState(false);

  useEffect(() => clearNotice(), [clearNotice]);

  if (deleted) return <PageBar title="Reports" />;
  if (!report)
    return (
      <>
        <PageBar title="Report not found" />
        <div className="pt-6 pb-12">
          <p className="mb-4 text-muted-foreground">
            There is no report here. It may have been deleted, or the page was
            reloaded: new reports last only until then.
          </p>
          <BackToReports />
        </div>
      </>
    );
  return (
    <Sheet
      key={report.id}
      report={report}
      printOnOpen={printOnOpen}
      onDelete={() => {
        setDeleted(true);
        remove(report.id);
        router.push('/reports');
      }}
    />
  );
}

function Sheet({
  report,
  printOnOpen,
  onDelete,
}: {
  report: Report;
  printOnOpen: boolean;
  onDelete: () => void;
}) {
  const { managers } = useManagers();
  const { edits } = useSiteEdits();
  const uat = useUat();
  const [details, setDetails] = useState<SiteDetail[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    loadReportSites(report)
      .then((found) => current && setDetails(found))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [report]);

  const sections = useMemo(
    () =>
      details &&
      buildSections(
        report.types,
        details.map((d) => withEdits(d, edits)),
        managers,
        todayIso()
      ),
    [report.types, details, managers, edits]
  );
  const printed = useRef(false);
  const ready = sections !== null;

  useEffect(() => {
    if (!printOnOpen || !ready || printed.current) return;
    // A moment later, so the contents are drawn first.
    const start = setTimeout(() => {
      printed.current = true;
      // Without ?print=1, so a reload doesn't print again.
      window.history.replaceState(null, '', window.location.pathname);
      window.print();
    }, 200);
    return () => clearTimeout(start);
  }, [printOnOpen, ready]);

  const sites = report.siteIds.length;

  return (
    <>
      <PageBar back={<BackToReports />} />
      <div className="mx-auto w-full max-w-5xl pt-6 pb-12 print:max-w-none print:p-0">
        <div className="mb-4 flex flex-wrap justify-end gap-3 print:hidden">
          <ConfirmDialog
            trigger="Delete"
            title="Delete this report?"
            {...DELETE_REPORT}
            onConfirm={onDelete}
          />
          <button
            type="button"
            disabled={!sections}
            onClick={() =>
              sections &&
              downloadCsv(
                withTestNote(reportCsv(sections), uat),
                downloadName(reportFileName(report.title), uat)
              )
            }
            className="inline-flex h-11 items-center gap-2 rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted disabled:opacity-50 md:h-10"
          >
            <Download
              className="size-5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Download CSV
          </button>
          <PrintButton />
        </div>

        <article className="rounded-lg border border-border bg-surface px-4 py-6 md:px-6 md:py-8 print:border-0 print:p-0">
          <header className="flex items-start justify-between gap-6 border-b border-border pb-5">
            <div className="min-w-0">
              <h1 className="font-display text-display font-semibold wrap-break-word">
                {report.title}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {sites} {sites === 1 ? 'site' : 'sites'} · made{' '}
                {formatDate(report.createdOn)} · shows today&apos;s data,{' '}
                {formatDate(todayIso())}
              </p>
            </div>
            <Image
              src="/brand/adair-interactive-logo.png"
              alt="Adair Interactive"
              width={976}
              height={301}
              className="hidden h-10 w-auto md:block print:block"
            />
          </header>
          {failed ? (
            <p role="alert" className="mt-6 text-sm text-destructive">
              We couldn&apos;t load this report. Reload the page to try again.
            </p>
          ) : sections ? (
            sections.map((s) => <ReportSectionTable key={s.type} section={s} />)
          ) : (
            <p role="status" className="mt-6 text-sm text-muted-foreground">
              Putting the report together…
            </p>
          )}
        </article>
      </div>
    </>
  );
}
