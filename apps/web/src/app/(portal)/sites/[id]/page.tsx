import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NotAvailableYet } from '@/features/portal/data-mode';
import { loadSiteDetail } from '@/features/site/load';
import { formatDate, nextVisit, todayIso } from '@/features/site/format';
import { CheckList } from '@/features/site/components/check-list';
import { SiteCount } from '@/features/site/components/site-count';
import { Empty, Section } from '@/features/site/components/section';

type Props = { params: Promise<{ id: string }> };

export default async function OverviewPage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  const today = todayIso();
  const visit = nextVisit(detail.visits, today);
  const base = `/sites/${detail.site.id}`;
  const { facility } = detail;
  const glance: Array<[string, ReactNode, string]> = [
    ['Levels and units', facility.levels, `${base}/building`],
    [
      'Tenants',
      <SiteCount
        key="tenants"
        siteId={detail.site.id}
        of="tenants"
        initial={detail.tenants.length}
      />,
      `${base}/people`,
    ],
    [
      'Wardens',
      <SiteCount
        key="wardens"
        siteId={detail.site.id}
        of="wardens"
        initial={detail.wardens.length}
      />,
      `${base}/people`,
    ],
    [
      'Equipment installed',
      detail.equipment.installed.length,
      `${base}/building`,
    ],
  ];

  return (
    <>
      <Section title="Checks">
        {detail.site.checks === null && (
          <Empty>No compliance data for this site yet.</Empty>
        )}
        <CheckList detail={detail} today={today} />
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Next visit">
          {visit ? (
            <dl className="grid grid-label-value gap-x-6 gap-y-1.5 text-sm">
              <dt className="text-muted-foreground">Date</dt>
              <dd className="font-medium">
                {formatDate(visit.date)}
                {visit.start && `, ${visit.start}–${visit.end}`}
              </dd>
              <dt className="text-muted-foreground">Visit</dt>
              <dd>{visit.kind}</dd>
              <dt className="text-muted-foreground">Technician</dt>
              <dd>{visit.technician}</dd>
              <dt className="text-muted-foreground">Stage</dt>
              <dd>{visit.stage}</dd>
            </dl>
          ) : (
            <Empty>No visit booked.</Empty>
          )}
        </Section>

        <Section sample title="Building at a glance">
          <ul className="grid grid-cols-2 gap-4">
            {glance.map(([label, value, href]) => (
              <li key={label}>
                <Link href={href} className="group block rounded-md">
                  <span className="block font-display text-figure font-semibold tabular-nums">
                    {value}
                  </span>
                  <span className="text-sm text-muted-foreground group-hover:text-foreground group-hover:underline">
                    {label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section
        title="Contacts"
        action={
          <Link
            href={`${base}/people`}
            className="text-sm font-medium text-primary hover:underline"
          >
            All contacts
          </Link>
        }
      >
        {detail.contacts === null ? (
          <NotAvailableYet change="Add contact" />
        ) : detail.contacts.length ? (
          <ul className="divide-y divide-border">
            {detail.contacts.slice(0, 2).map((c, i) => (
              // Two contacts can share an inbox, so the email is no key.
              <li key={i} className="py-2.5">
                <span className="font-medium">{c.name}</span>
                <span className="block text-sm text-muted-foreground">
                  {c.position}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No site contacts recorded.</Empty>
        )}
      </Section>
    </>
  );
}
