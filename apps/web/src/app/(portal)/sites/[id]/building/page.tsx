import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { EQUIPMENT_GROUPS } from '@/lib/data/site-detail';
import { loadSiteDetail } from '@/features/site/load';
import { levelsOf } from '@/features/site/tenants';
import { SiteCount } from '@/features/site/components/site-count';
import { Empty, Section, Table } from '@/features/site/components/section';

type Props = { params: Promise<{ id: string }> };

export default async function BuildingPage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  const { facility, equipment } = detail;
  const installed = new Set(equipment.installed);
  const facts: Array<[string, ReactNode]> = [
    ['Staff on site', facility.staffOnSite],
    ['Levels or units', facility.levels],
    ['Non-standard levels or units', facility.nonStandardLevels],
    [
      'Wardens',
      <SiteCount
        key="wardens"
        siteId={detail.site.id}
        of="wardens"
        initial={detail.wardens.length}
      />,
    ],
    [
      'Tenants',
      <SiteCount
        key="tenants"
        siteId={detail.site.id}
        of="tenants"
        initial={detail.tenants.length}
      />,
    ],
    [
      'Tenanted levels or units',
      <SiteCount
        key="tenantedLevels"
        siteId={detail.site.id}
        of="tenantedLevels"
        initial={new Set(detail.tenants.flatMap(levelsOf)).size}
      />,
    ],
  ];

  return (
    <>
      <Section sample title="Facility">
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-display text-figure font-semibold tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section sample title="Operating hours">
          <Table
            layout="fit"
            head={['Day', 'Hours']}
            rows={facility.hours.map((h) => [
              h.day,
              h.open ? (
                `${h.open}–${h.close}`
              ) : (
                <span key="c" className="text-muted-foreground">
                  Closed
                </span>
              ),
            ])}
          />
        </Section>
        <Section sample title="Fire control and facility systems">
          {facility.systems.length ? (
            <ul className="list-disc space-y-1 pl-5">
              {facility.systems.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : (
            <Empty>No fire control or facility systems recorded.</Empty>
          )}
        </Section>
      </div>

      <Section sample title="Equipment">
        <div className="grid gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
          {EQUIPMENT_GROUPS.map((group) => {
            const have = group.items.filter((i) => installed.has(i));
            const missing = group.items.filter((i) => !installed.has(i));
            return (
              <div key={group.name}>
                <h3 className="font-display text-key font-semibold text-muted-foreground uppercase">
                  {group.name}
                </h3>
                {have.length ? (
                  <ul className="mt-1.5 space-y-1">
                    {have.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    None installed.
                  </p>
                )}
                {missing.length > 0 && (
                  <details className="mt-1.5 text-sm text-muted-foreground">
                    <summary className="cursor-pointer rounded-sm">
                      Not installed ({missing.length})
                    </summary>
                    <ul className="mt-1 space-y-0.5 pl-4">
                      {missing.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            );
          })}
          <div>
            <h3 className="font-display text-key font-semibold text-muted-foreground uppercase">
              Other site equipment
            </h3>
            <p className="mt-1.5">
              {equipment.other || (
                <span className="text-sm text-muted-foreground">
                  None recorded.
                </span>
              )}
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
