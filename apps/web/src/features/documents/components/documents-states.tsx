import type { ReactNode } from 'react';

export function DocumentsHead({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 pt-6 pb-4">
      <h1 className="font-display text-display font-semibold">Documents</h1>
      {children}
    </div>
  );
}

const bar = 'block rounded-sm bg-muted';

export function DocumentsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading documents">
      <DocumentsHead />
      <span className={`${bar} my-4 h-11 w-full md:h-10 md:w-80`} />
      <div className="rounded-lg border border-border bg-surface">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="space-y-2 border-b border-border px-4 py-4 last:border-b-0"
          >
            <span className={`${bar} h-4 w-1/2`} />
            <span className={`${bar} h-3 w-1/4`} />
          </div>
        ))}
      </div>
    </div>
  );
}
