'use client';

import type { Visit } from '@/lib/data/site-detail';
import { formatDate } from '../format';
import { FilteredList } from './filtered-list';
import { Section } from './section';

function VisitRows({ visits }: { visits: Visit[] }) {
  return (
    <ul className="divide-y divide-border">
      {visits.map((v) => (
        <li
          key={v.jobNumber}
          className="grid gap-1 py-3 md:grid-visit md:gap-4"
        >
          <span className="font-medium">
            {formatDate(v.date)}
            {v.start && (
              <span className="block text-sm font-normal text-muted-foreground">
                {v.start}–{v.end}
              </span>
            )}
          </span>
          <span>
            {v.kind}
            <span className="block text-sm text-muted-foreground">
              Job <span className="tabular-nums">{v.jobNumber}</span> ·{' '}
              {v.technician} · due {formatDate(v.dueDate)}
              {v.completedOn ? ` · completed ${formatDate(v.completedOn)}` : ''}
            </span>
          </span>
          <span className="text-sm text-muted-foreground">{v.stage}</span>
        </li>
      ))}
    </ul>
  );
}

export function TrainingVisits({
  visits,
  today,
}: {
  visits: Visit[];
  today: string;
}) {
  const upcoming = visits
    .filter((v) => v.completedOn === null && v.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const completed = visits
    .filter((v) => v.completedOn !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
  const matches = (v: Visit, q: string) =>
    v.kind.toLocaleLowerCase('en-AU').includes(q);

  return (
    <>
      <Section title="Upcoming visits">
        {upcoming.length ? (
          <FilteredList
            items={upcoming}
            label="Search upcoming visits"
            placeholder="Kind of training"
            matches={matches}
            render={(items) => <VisitRows visits={items} />}
            noMatch="No upcoming visits match."
          />
        ) : (
          <p className="py-2 text-sm text-muted-foreground">
            No visits booked.
          </p>
        )}
      </Section>
      <Section title="Completed">
        {completed.length ? (
          <FilteredList
            items={completed}
            label="Search completed visits"
            placeholder="Kind of training"
            matches={matches}
            render={(items) => <VisitRows visits={items} />}
            noMatch="No completed visits match."
          />
        ) : (
          <p className="py-2 text-sm text-muted-foreground">
            No completed visits on record.
          </p>
        )}
      </Section>
    </>
  );
}
