import Link from 'next/link';
import type { ReactNode } from 'react';

export const ADD_BUTTON =
  'inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10';

export function ManagersHead({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 pt-6 pb-4">
      <h1 className="font-display text-display font-semibold">Managers</h1>
      {children}
    </div>
  );
}

const bar = 'block rounded-sm bg-muted';

export function ManagersSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading managers">
      <ManagersHead />
      <div className="my-4 flex gap-3">
        <span className={`${bar} h-11 w-full md:h-10 md:w-80`} />
        <span className={`${bar} hidden h-10 w-72 md:block`} />
      </div>
      <div className="rounded-lg border border-border bg-surface">
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="space-y-2 border-b border-border px-4 py-4 last:border-b-0"
          >
            <span className={`${bar} h-4 w-1/2`} />
            <span className={`${bar} h-3 w-1/3`} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ManagersEmpty() {
  return (
    <div className="rounded-lg border border-border bg-surface px-6 py-8">
      <h2 className="font-display text-headline font-semibold">
        No managers yet
      </h2>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Add the people in your company who should sign in and look after your
        sites.
      </p>
      <Link href="/managers/new" className={`${ADD_BUTTON} mt-4`}>
        Add manager
      </Link>
    </div>
  );
}
