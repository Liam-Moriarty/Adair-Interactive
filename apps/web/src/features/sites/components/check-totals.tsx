import { cn } from '@/lib/utils';
import { CHECK_KEYS, type CheckKey } from '@/lib/data/types';
import { CHECK_LABELS } from './marks';

type CheckTotalsProps = {
  missing: Record<CheckKey, number>;
  withData: number;
  active: CheckKey | null;
  onToggle: (key: CheckKey) => void;
};

/** One button per check: how many sites are missing it. Pressing one shows
 * only those sites. */
export function CheckTotals({
  missing,
  withData,
  active,
  onToggle,
}: CheckTotalsProps) {
  return (
    <div className="grid overflow-hidden rounded-lg border border-border bg-surface md:grid-cols-3">
      {CHECK_KEYS.map((key) => {
        const count = missing[key];
        const pressed = active === key;
        const share = withData ? (count / withData) * 100 : 0;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={pressed}
            aria-label={`${CHECK_LABELS[key]}: ${count === 0 ? 'no sites missing it' : `${count} sites missing it`}`}
            disabled={count === 0}
            onClick={() => onToggle(key)}
            className={cn(
              'group flex flex-col gap-1 border-b border-border px-5 pt-3 pb-3.5 text-left transition-colors last:border-b-0 md:border-r md:border-b-0 md:last:border-r-0',
              'focus-visible:-outline-offset-4 disabled:cursor-default',
              pressed
                ? 'bg-inverse text-inverse-foreground focus-visible:outline-inverse-foreground'
                : 'hover:bg-background'
            )}
          >
            <span
              // Plain strings: cn() would drop text-key as a clashing text-* class.
              className={`font-display text-key uppercase ${pressed ? 'text-inverse-muted' : 'text-muted-foreground'}`}
            >
              {CHECK_LABELS[key]}
            </span>
            {count === 0 ? (
              <span className="text-sm font-medium">No sites missing it</span>
            ) : (
              <span className="flex items-baseline gap-2">
                <span className="font-display text-figure font-semibold tabular-nums">
                  {count}
                </span>
                <span
                  className={cn(
                    'text-sm font-medium',
                    pressed ? 'text-inverse-foreground' : 'text-attention-ink'
                  )}
                >
                  sites missing it
                </span>
              </span>
            )}
            <span
              aria-hidden="true"
              className={cn(
                'mt-1 block h-1.5 overflow-hidden rounded-full',
                pressed ? 'bg-inverse-muted/30' : 'bg-muted'
              )}
            >
              <span
                className="block h-full rounded-full bg-attention"
                style={{ width: `${share}%` }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
