'use client';

import { createContext, useContext, useId, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { formatDate, todayIso } from '@/features/site/format';

// Whether the app shows Simpro UAT or invented data. Parts that only matter
// for one of them ask here, so nothing shows on invented data.
const Context = createContext(false);

export const DataModeProvider = ({
  uat,
  children,
}: {
  uat: boolean;
  children: ReactNode;
}) => <Context.Provider value={uat}>{children}</Context.Provider>;

export const useUat = () => useContext(Context);

/** On every page in UAT mode, and on paper: a printed report mixes real sites
 * with made-up dates. */
export function DataBanner() {
  if (!useUat()) return null;
  return (
    <p
      role="note"
      className="flex gap-2 bg-attention-soft px-4 py-2 text-sm md:px-6 xl:px-8"
    >
      <Info
        className="mt-0.5 size-4 shrink-0 text-attention-ink"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span>
        Test data from Simpro UAT, as at {formatDate(todayIso())}. Read only.
        Parts marked Sample are made up, and so are the diagram and manual
        checks in each score.
      </span>
    </p>
  );
}

/** Beside the title of anything made up. */
export function SampleMark() {
  if (!useUat()) return null;
  return (
    <span className="inline-flex shrink-0 items-center rounded-sm bg-attention-soft px-2 py-0.5 font-sans text-sm font-medium text-attention-ink">
      Sample
    </span>
  );
}

/** A change to Simpro that the app must not make. It can be reached, so
 * everyone can find out why it does nothing. */
export function ReadOnlyButton({ children }: { children: string }) {
  const id = useId();
  if (!useUat()) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        aria-disabled="true"
        aria-describedby={id}
        className="h-11 shrink-0 cursor-not-allowed rounded-md bg-muted px-4 text-sm font-medium text-ink-subtle md:h-10"
      >
        {children}
      </button>
      <span id={id} className="text-sm text-muted-foreground">
        Read only: this comes from Simpro
      </span>
    </div>
  );
}

/** In place of what Simpro holds but can't be read yet. */
export function NotAvailableYet({ change }: { change: string }) {
  return (
    <div className="space-y-3 py-2">
      <p className="text-muted-foreground">Not available yet</p>
      <ReadOnlyButton>{change}</ReadOnlyButton>
    </div>
  );
}
