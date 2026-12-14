// While a tab loads, the head and tabs stay and the tab's sheet is a skeleton.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="space-y-3 rounded-lg border border-border bg-surface px-5 py-5"
        >
          <span className="block h-5 w-40 rounded-sm bg-muted" />
          <span className="block h-4 w-full rounded-sm bg-muted" />
          <span className="block h-4 w-2/3 rounded-sm bg-muted" />
          <span className="block h-4 w-3/4 rounded-sm bg-muted" />
        </div>
      ))}
    </div>
  );
}
