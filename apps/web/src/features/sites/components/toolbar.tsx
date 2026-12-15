import { useRef } from 'react';
import { Download, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SiteState, View } from '../logic';
import { STATE_LABELS } from './marks';

const CHIPS: ReadonlyArray<{
  view: View;
  label: string;
  count: SiteState | 'all';
}> = [
  { view: 'all', label: 'All', count: 'all' },
  { view: 'incomplete', label: STATE_LABELS.incomplete, count: 'incomplete' },
  { view: 'complete', label: STATE_LABELS.complete, count: 'complete' },
  { view: 'no-data', label: STATE_LABELS['no-data'], count: 'no-data' },
];

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
};

export function SearchField({
  value,
  onChange,
  label = 'Search sites',
  placeholder = 'Name or site ID',
}: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="relative w-full md:w-56 xl:w-72">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
        strokeWidth={1.75}
      />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onChange('');
        }}
        className="h-11 w-full rounded-md border border-input bg-surface pr-10 pl-10 text-base text-foreground placeholder:text-ink-subtle no-search-cancel md:h-10"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange('');
            input.current?.focus();
          }}
          className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted"
        >
          <X className="size-4" strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}

type StateChipsProps = {
  view: View;
  counts: Record<SiteState | 'all', number>;
  onChange: (view: View) => void;
};

export function StateChips({ view, counts, onChange }: StateChipsProps) {
  return (
    <div
      role="group"
      aria-label="Show sites"
      className="-mx-4 flex gap-2 no-scrollbar overflow-x-auto px-4 py-1.5 md:mx-0 md:px-0"
    >
      {CHIPS.map((chip) => {
        const pressed = view === chip.view;
        const count = counts[chip.count];
        return (
          <button
            key={chip.view}
            type="button"
            aria-pressed={pressed}
            disabled={count === 0}
            onClick={() => onChange(chip.view)}
            className={cn(
              'relative inline-flex h-8 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors',
              'before:absolute before:-inset-y-1.5 before:inset-x-0 disabled:opacity-50',
              pressed
                ? 'border-foreground bg-foreground text-surface'
                : 'border-input bg-surface text-muted-foreground hover:bg-muted'
            )}
          >
            {chip.label}
            <span className="tabular-nums opacity-80">{count}</span>
          </button>
        );
      })}
    </div>
  );
}

type ExportButtonProps = {
  count: number;
  onExport: () => void;
  className?: string;
};

export function ExportButton({
  count,
  onExport,
  className,
}: ExportButtonProps) {
  return (
    <Button
      variant="outline"
      disabled={count === 0}
      onClick={onExport}
      className={cn(
        'h-11 gap-2 rounded-md border-input bg-surface px-4 text-sm text-foreground hover:bg-muted md:h-10',
        // The design's focus ring (2px solid, 2px gap), not shadcn's soft one.
        'focus-visible:border-input focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        className
      )}
    >
      <Download className="size-5" strokeWidth={1.75} aria-hidden="true" />
      Export CSV
    </Button>
  );
}
