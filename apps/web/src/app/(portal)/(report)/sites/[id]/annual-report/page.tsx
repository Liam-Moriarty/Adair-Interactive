import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { SampleMark } from '@/features/portal/data-mode';
import { loadSiteDetail } from '@/features/site/load';
import { formatDate, todayIso } from '@/features/site/format';
import { fullAddress } from '@/features/sites/address';
import { PageBar } from '@/features/portal/page-bar';
import { PrintButton } from '@/features/site/components/print-button';
import { reportItems } from '@/features/site/report';

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: 'Annual compliance report · Adair Interactive',
};

const Tick = ({ ok }: { ok: boolean }) => (
  <span
    className={
      ok ? 'font-medium text-positive' : 'font-medium text-attention-ink'
    }
  >
    {ok ? 'Yes' : 'No'}
  </span>
);

export default async function AnnualReportPage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  const today = todayIso();
  const { site, compliance } = detail;
  const items = reportItems(compliance, today);

  return (
    <>
      <PageBar
        back={
          <Link
            href={`/sites/${site.id}`}
            className="-ml-2 inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted md:h-10"
          >
            <ArrowLeft
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Back to site
          </Link>
        }
      />
      <div className="mx-auto w-full max-w-3xl pt-6 pb-12 print:max-w-none print:p-0">
        <div className="mb-4 flex justify-end print:hidden">
          <PrintButton />
        </div>
        <article className="rounded-lg border border-border bg-surface px-6 py-8 print:border-0 print:p-0">
          <header className="flex items-start justify-between gap-6 border-b border-border pb-5">
            <h1 className="font-display text-display font-semibold">
              Annual compliance report <SampleMark />
            </h1>
            <Image
              src="/brand/adair-interactive-logo.png"
              alt="Adair Interactive"
              width={976}
              height={301}
              className="h-10 w-auto"
            />
          </header>

          <dl className="mt-5 space-y-1">
            <div className="flex gap-2">
              <dt className="font-medium">Site:</dt>
              <dd>{site.name}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-medium">Address:</dt>
              <dd>{fullAddress(site)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-medium">Date of review:</dt>
              <dd>{formatDate(today)}</dd>
            </div>
          </dl>

          <p className="mt-6">
            The following training and documentation have been reviewed by Adair
            Evacuation Consultants against Australian Standard AS 3745-2010.
          </p>

          <table className="mt-4 w-full border-collapse text-sm">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="border-b border-border py-2 text-left font-display text-key text-muted-foreground uppercase"
                >
                  Item
                </th>
                <th
                  scope="col"
                  className="border-b border-border py-2 text-left font-display text-key text-muted-foreground uppercase"
                >
                  Compliant
                </th>
                <th
                  scope="col"
                  className="border-b border-border py-2 text-left font-display text-key text-muted-foreground uppercase"
                >
                  Valid until
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map(({ label, met, validUntil }, i) => (
                <tr key={label} className="border-b border-border">
                  <td className="py-2.5 pr-4">
                    {i + 1}. {label}
                  </td>
                  <td className="py-2.5 pr-4">
                    <Tick ok={met} />
                  </td>
                  <td className="py-2.5 tabular-nums">
                    {validUntil ? formatDate(validUntil) : 'None on record'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="mt-8 font-display text-headline font-semibold">
            Recommendations
          </h2>
          <div className="mt-2 h-24 rounded-md border border-border" />

          <p className="mt-6 text-xs text-muted-foreground">
            This report confirms that the emergency management plan and
            evacuation diagrams were compliant with AS 3745 at the time of
            supply and remain within the 5 year validity period. It does not
            certify that any changes made to the floor plans, equipment,
            assembly area or procedures after that period are compliant with the
            Standard, or that the diagrams and manuals are in place or still in
            working order.
          </p>

          <dl className="mt-6 space-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="font-medium">Reviewing officer:</dt>
              <dd>
                {detail.reviewingOfficer} <SampleMark />
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-medium">Date:</dt>
              <dd>{formatDate(today)}</dd>
            </div>
          </dl>
          <p className="mt-8 text-sm text-muted-foreground">
            Adair Evacuation Consultants · Prepare People For Emergencies · 1300
            213 000
          </p>
        </article>
      </div>
    </>
  );
}
