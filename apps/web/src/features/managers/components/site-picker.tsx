'use client';

import { memo, useId, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { SiteName } from '../store';
import { Tick } from './tick';

const LINK_BUTTON =
  'h-11 rounded-sm px-1 text-sm font-medium text-primary hover:underline md:h-8';

/** Drawn again only when its own values change: with hundreds of sites, doing
 * it for every letter typed elsewhere in the form is slow. */
export const SitePicker = memo(function SitePicker({
  id,
  legend,
  sites,
  value,
  onChange,
  error,
  errorId,
}: {
  /** Where the error list links to; the fieldset is named by its legend. */
  id: string;
  legend: string;
  sites: SiteName[];
  value: number[];
  onChange: (ids: number[]) => void;
  error?: string;
  errorId: string;
}) {
  const [query, setQuery] = useState('');
  const countId = useId();
  const chosen = new Set(value);
  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('en-AU');
    return sites
      .filter(
        (s) =>
          !q ||
          s.name.toLocaleLowerCase('en-AU').includes(q) ||
          String(s.id).includes(q)
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'en-AU'));
  }, [sites, query]);

  const set = (ids: Iterable<number>) => onChange([...new Set(ids)]);

  return (
    <fieldset
      id={id}
      tabIndex={-1}
      className="focus:outline-none"
      aria-describedby={error ? `${countId} ${errorId}` : countId}
      aria-invalid={error ? true : undefined}
    >
      <legend className="font-display text-headline font-semibold">
        {legend} <span aria-hidden="true">*</span>
      </legend>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="relative w-full md:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
          />
          <input
            type="search"
            aria-label="Find a site"
            placeholder="Site name or ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 w-full rounded-md border border-input bg-surface pr-3 pl-10 text-base placeholder:text-ink-subtle md:h-10"
          />
        </div>
        <button
          type="button"
          className={LINK_BUTTON}
          onClick={() => set([...value, ...shown.map((s) => s.id)])}
        >
          Select all shown
        </button>
        <button type="button" className={LINK_BUTTON} onClick={() => set([])}>
          Clear
        </button>
        <p
          id={countId}
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {value.length} {value.length === 1 ? 'site' : 'sites'} chosen
        </p>
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="mt-3 max-h-80 overflow-y-auto rounded-md border border-border px-3 py-1">
        {shown.length ? (
          shown.map((s) => (
            <Tick
              key={s.id}
              label={s.name}
              checked={chosen.has(s.id)}
              onChange={(on) =>
                set(on ? [...value, s.id] : value.filter((id) => id !== s.id))
              }
            />
          ))
        ) : (
          <p className="py-2 text-sm text-muted-foreground">No sites match.</p>
        )}
      </div>
    </fieldset>
  );
});
