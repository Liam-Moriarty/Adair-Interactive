import { cn } from '@/lib/utils';
import { CHECK_KEYS, type Site } from '@/lib/data/types';
import { checksMet, siteState, type SuburbGroup } from '../logic';
import { CHECK_LABELS, STATE_LABELS, StatusMark } from './marks';

export const suburbAnchor = (suburb: string) =>
  `suburb-${suburb.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

const CHECK_SHORT = {
  diagram: 'Diagram',
  manual: 'Manual',
  training: 'Training',
} as const;

const statusWord = (site: Site, key: (typeof CHECK_KEYS)[number]) =>
  site.checks ? (site.checks[key] === 'met' ? 'met' : 'missing') : 'no data';

function summary(site: Site): string {
  const met = checksMet(site);
  const state = STATE_LABELS[siteState(site)];
  return met === null ? state : `${state}, ${met} of 3 checks met`;
}

type SiteRowProps = {
  site: Site;
  selected: boolean;
  onSelect: (id: number) => void;
};

function SiteRow({ site, selected, onSelect }: SiteRowProps) {
  return (
    <li
      className={cn(
        'relative flex cursor-pointer flex-col gap-2 border-b border-border px-4 py-3 last:border-b-0 hover:bg-background md:flex-row md:items-center',
        selected && 'bg-background selected-marker'
      )}
      // The whole row opens the site. Keyboard users reach the same action
      // through the name's link, so the row itself needs no key handler.
      onClick={(e) => {
        if (!(e.target as Element).closest('a')) onSelect(site.id);
      }}
    >
      <div className="min-w-0 flex-1">
        <a
          href={`?site=${site.id}`}
          aria-current={selected ? 'true' : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onSelect(site.id);
          }}
          className="font-medium text-foreground after:absolute after:inset-0 hover:underline"
        >
          {site.name}
        </a>
        <p className="text-sm text-muted-foreground">
          {site.address.street.replace(/\n/g, ', ')} · Site{' '}
          <span className="tabular-nums">{site.id}</span>
          <span className="sr-only">. {summary(site)}</span>
        </p>
      </div>
      <div className="flex gap-4 md:gap-0">
        {CHECK_KEYS.map((key) => (
          <span
            key={key}
            className="flex items-center gap-1.5 md:w-19 md:justify-start"
          >
            <StatusMark
              status={site.checks?.[key] ?? null}
              label={`${CHECK_LABELS[key]}: ${statusWord(site, key)}`}
            />
            <span
              aria-hidden="true"
              className="text-sm text-muted-foreground md:hidden"
            >
              {CHECK_SHORT[key]}
            </span>
          </span>
        ))}
      </div>
    </li>
  );
}

type SiteListProps = {
  groups: SuburbGroup[];
  showGroups: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export function SiteList({
  groups,
  showGroups,
  selectedId,
  onSelect,
}: SiteListProps) {
  const rows = (sites: Site[]) => (
    <ul>
      {sites.map((site) => (
        <SiteRow
          key={site.id}
          site={site}
          selected={site.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div
        aria-hidden="true"
        className="hidden h-10 items-center border-b border-border px-4 font-display text-key text-muted-foreground uppercase md:flex"
      >
        <span className="flex-1">Site</span>
        {CHECK_KEYS.map((key) => (
          <span key={key} className="w-19">
            {CHECK_SHORT[key]}
          </span>
        ))}
      </div>
      {showGroups
        ? groups.map((group) => (
            <section
              key={group.suburb}
              aria-labelledby={suburbAnchor(group.suburb)}
            >
              <h2
                id={suburbAnchor(group.suburb)}
                tabIndex={-1}
                data-suburb={group.suburb}
                className="flex scroll-mt-24 items-baseline gap-3 border-b border-border px-4 pt-4 pb-2 font-display text-headline font-semibold"
              >
                {group.suburb}
                <span className="font-sans text-sm font-normal text-muted-foreground tabular-nums">
                  {group.sites.length}{' '}
                  {group.sites.length === 1 ? 'site' : 'sites'}
                </span>
              </h2>
              {rows(group.sites)}
            </section>
          ))
        : rows(
            groups
              .flatMap((g) => g.sites)
              .sort((a, b) => a.name.localeCompare(b.name, 'en-AU'))
          )}
    </div>
  );
}
