import { PageBar } from '@/features/portal/page-bar';

const bar = 'block rounded-sm bg-muted';

export function DocumentsSkeleton() {
  return (
    <>
      <PageBar title="Documents" />
      <div
        aria-busy="true"
        aria-label="Loading documents"
        className="pt-6 pb-12"
      >
        <span className={`${bar} mb-6 h-28 w-full`} />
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
    </>
  );
}
