import type { Manager } from '@/lib/data/types';
import { fullName } from '../logic';
import { LoginBadge } from './login-badge';

type ManagerListProps = {
  managers: Manager[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export function ManagerList({
  managers,
  selectedId,
  onSelect,
}: ManagerListProps) {
  return (
    <ul
      aria-label="Managers"
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      {managers.map((m) => {
        const selected = m.id === selectedId;
        return (
          <li
            key={m.id}
            className={
              selected
                ? 'relative flex cursor-pointer flex-col gap-2 border-b border-border bg-background px-4 py-3 selected-marker last:border-b-0 md:flex-row md:items-center'
                : 'relative flex cursor-pointer flex-col gap-2 border-b border-border px-4 py-3 last:border-b-0 hover:bg-background md:flex-row md:items-center'
            }
            // The whole row opens the manager. Keyboard users reach the same
            // action through the name's link.
            onClick={(e) => {
              if (!(e.target as Element).closest('a')) onSelect(m.id);
            }}
          >
            <div className="min-w-0 flex-1">
              <a
                href={`?manager=${m.id}`}
                aria-current={selected ? 'true' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  onSelect(m.id);
                }}
                className="font-medium text-foreground after:absolute after:inset-0 hover:underline"
              >
                {fullName(m)}
              </a>
              <p className="text-sm break-all text-muted-foreground">
                {m.username} · {m.email}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground tabular-nums md:w-20 md:text-right">
                {m.siteIds.length} {m.siteIds.length === 1 ? 'site' : 'sites'}
              </span>
              {m.removedOn ? (
                <span className="text-sm text-muted-foreground">Removed</span>
              ) : (
                <LoginBadge on={m.loginEnabled} />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
