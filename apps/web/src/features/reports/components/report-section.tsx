import type { ReportType } from '@/lib/data/reports';
import { SampleMark } from '@/features/portal/data-mode';
import Link from 'next/link';
import { useId } from 'react';
import { StatusMark } from '@/features/sites/components/marks';
import type { ReportRow, ReportSection } from '../logic';

const MARKS = {
  Met: ['met', 'text-positive'],
  Missing: ['missing', 'font-medium text-attention-ink'],
  Overdue: ['missing', 'font-medium text-attention-ink'],
  'No data': [null, 'text-muted-foreground'],
} as const;

const isMark = (value: string): value is keyof typeof MARKS => value in MARKS;

/** A status gets its mark beside the word, like the rest of the portal. */
function Cell({ value }: { value: string }) {
  if (!value) return <span className="text-muted-foreground">—</span>;
  // An email may break anywhere, so a long one can't push the table off the
  // page when printed.
  if (value.includes('@'))
    return <span className="wrap-anywhere">{value}</span>;
  // Phone numbers, dates and levels read badly broken over two lines.
  if (!isMark(value))
    return value.length < 15 ? (
      <span className="whitespace-nowrap">{value}</span>
    ) : (
      value
    );
  const [status, colour] = MARKS[value];
  return (
    <span className={`inline-flex items-center gap-2 ${colour}`}>
      <StatusMark status={status} label="" size={16} />
      {value}
    </span>
  );
}

const SiteLink = ({ row }: { row: ReportRow }) => (
  <Link href={`/sites/${row.siteId}`} className="font-medium hover:underline">
    {row.site}
  </Link>
);

const TH =
  'border-b border-border py-2 pr-4 print:pr-2 text-left align-bottom font-display text-key text-muted-foreground uppercase';
const TD = 'py-2 pr-4 print:pr-2 align-top wrap-break-word';

/** Rows next to each other for the same site, as one group. */
function bySite(rows: readonly ReportRow[]): ReportRow[][] {
  const groups: ReportRow[][] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    if (last?.[0]!.siteId === row.siteId) last.push(row);
    else groups.push([row]);
  }
  return groups;
}

/** Not from Simpro, even in UAT mode. */
const MADE_UP: readonly ReportType[] = ['site-managers', 'wardens', 'tenants'];

export function ReportSectionTable({ section }: { section: ReportSection }) {
  const id = useId();
  const { head, rows, none } = section;
  return (
    <section className="mt-8">
      <h2 id={id} className="font-display text-headline font-semibold">
        {section.name} {MADE_UP.includes(section.type) && <SampleMark />}
      </h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{none}</p>
      ) : (
        <div className="mt-2 overflow-x-auto print:overflow-visible">
          <table
            aria-labelledby={id}
            className="w-full min-w-2xl border-collapse text-sm print:min-w-0 print:text-xs"
          >
            <thead>
              <tr>
                {!section.bySite && (
                  <th scope="col" className={TH}>
                    Site
                  </th>
                )}
                {head.map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className={section.bySite ? `${TH} first:pl-2` : TH}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            {section.bySite ? (
              bySite(rows).map((group) => (
                <tbody key={group[0]!.siteId}>
                  <tr className="break-after-avoid">
                    <th
                      scope="rowgroup"
                      colSpan={head.length}
                      className="bg-background px-2 py-2 text-left"
                    >
                      <SiteLink row={group[0]!} />
                    </th>
                  </tr>
                  {group.map((row, i) => (
                    <tr
                      key={i}
                      className="break-inside-avoid border-b border-border"
                    >
                      {row.cells ? (
                        row.cells.map((value, j) => (
                          <td key={j} className={`${TD} first:pl-2`}>
                            <Cell value={value} />
                          </td>
                        ))
                      ) : (
                        <td
                          colSpan={head.length}
                          className={`${TD} pl-2 text-muted-foreground`}
                        >
                          {none}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              ))
            ) : (
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={i}
                    className="break-inside-avoid border-b border-border"
                  >
                    <td className={TD}>
                      <SiteLink row={row} />
                    </td>
                    {row.cells!.map((value, j) => (
                      <td key={j} className={`${TD} tabular-nums`}>
                        <Cell value={value} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      )}
    </section>
  );
}
