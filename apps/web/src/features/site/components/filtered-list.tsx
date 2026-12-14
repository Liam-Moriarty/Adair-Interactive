'use client';

import { useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';

/** A search box over a list of items; the list renders what matches. */
export function FilteredList<T>({
  items,
  label,
  placeholder,
  matches,
  render,
  noMatch,
}: {
  items: T[];
  label: string;
  placeholder: string;
  matches: (item: T, query: string) => boolean;
  render: (items: T[]) => ReactNode;
  noMatch: string;
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLocaleLowerCase('en-AU');
  const shown = q ? items.filter((i) => matches(i, q)) : items;
  return (
    <>
      <div className="relative mb-3 w-full md:w-80">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
          strokeWidth={1.75}
        />
        <input
          type="search"
          aria-label={label}
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-11 w-full rounded-md border border-input bg-surface pr-3 pl-10 text-base placeholder:text-ink-subtle md:h-10"
        />
      </div>
      {shown.length ? (
        render(shown)
      ) : (
        <p className="py-2 text-sm text-muted-foreground">{noMatch}</p>
      )}
    </>
  );
}
