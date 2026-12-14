import { cn } from '@/lib/utils';
import type { SuburbGroup } from '../logic';

type SuburbNavProps = {
  groups: SuburbGroup[];
  current: string | null;
  onJump: (suburb: string) => void;
};

/** Suburbs A to Z with how many of their listed sites need work. For moving
 * around only; it does not filter. */
export function SuburbIndex({ groups, current, onJump }: SuburbNavProps) {
  return (
    <nav aria-label="Suburbs">
      <div className="flex justify-between px-3 pb-2 font-display text-key text-muted-foreground uppercase">
        <span>Suburb</span>
        <span>Needs work</span>
      </div>
      <ul>
        {groups.map((group) => {
          const isCurrent = group.suburb === current;
          return (
            <li key={group.suburb}>
              <button
                type="button"
                aria-current={isCurrent ? 'location' : undefined}
                onClick={() => onJump(group.suburb)}
                className={cn(
                  'flex w-full justify-between rounded-md px-3 py-2 text-left text-sm',
                  isCurrent
                    ? 'bg-surface font-medium text-foreground selected-marker'
                    : 'text-muted-foreground hover:bg-surface hover:text-foreground'
                )}
              >
                {group.suburb}
                <span
                  className={cn(
                    'font-medium tabular-nums',
                    group.needsWork ? 'text-attention-ink' : 'text-ink-subtle'
                  )}
                >
                  {group.needsWork}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
