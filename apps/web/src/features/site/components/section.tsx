import { useId, type ReactNode } from 'react';
import { SampleMark } from '@/features/portal/data-mode';
import { StatusMark } from '@/features/sites/components/marks';

/** A titled sheet: the building block of every tab. */
export function Section({
  title,
  action,
  sample = false,
  children,
}: {
  title: string;
  /** Made up, even when the rest is from Simpro. */
  sample?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="rounded-lg border border-border bg-surface px-5 pt-4 pb-5"
    >
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={id} className="font-display text-headline font-semibold">
            {title}
          </h2>
          {sample && <SampleMark />}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-2 text-sm text-muted-foreground">{children}</p>;
}

/**
 * A plain table: header keys in the Key style, hairlines between rows.
 * - default: keeps a readable width and scrolls sideways on small screens
 * - fit: a short table that never needs to scroll
 * - stack: below 1024px each row becomes label and value pairs instead,
 *   for tables too wide to read by scrolling (people, with phone and email)
 */
export function Table({
  head,
  rows,
  layout,
}: {
  head: string[];
  rows: ReactNode[][];
  layout?: 'fit' | 'stack';
}) {
  const table = (
    <div
      className={
        layout === 'stack'
          ? '-mx-5 hidden overflow-x-auto lg:block'
          : '-mx-5 overflow-x-auto'
      }
    >
      <table
        className={
          layout === 'fit'
            ? 'w-full border-collapse text-sm'
            : 'w-full min-w-xl border-collapse text-sm'
        }
      >
        <thead>
          <tr>
            {head.map((h) => (
              <th
                key={h}
                scope="col"
                className="h-10 border-b border-border px-5 text-left font-display text-key font-semibold whitespace-nowrap text-muted-foreground uppercase"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-border last:border-b-0">
              {row.map((cell, j) => (
                <td key={j} className="px-5 py-3 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  if (layout !== 'stack') return table;
  return (
    <>
      {table}
      <ul className="divide-y divide-border lg:hidden">
        {rows.map((row, i) => (
          <li key={i} className="py-3">
            <dl className="grid grid-label-value gap-x-6 gap-y-1.5 text-sm">
              {row.map((cell, j) => (
                <div key={j} className="contents">
                  <dt className="text-muted-foreground">{head[j]}</dt>
                  <dd className="min-w-0">{cell}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

export function MetWord({ met }: { met: boolean }) {
  // The word says it, so the mark is decoration for screen readers.
  return (
    <span
      className={
        met
          ? 'inline-flex items-center gap-2 whitespace-nowrap text-positive'
          : 'inline-flex items-center gap-2 font-medium whitespace-nowrap text-attention-ink'
      }
    >
      <StatusMark status={met ? 'met' : 'missing'} label="" size={16} />
      {met ? 'Met' : 'Missing'}
    </span>
  );
}
