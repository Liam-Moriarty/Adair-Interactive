'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { SiteDetail } from '@/lib/data/site-detail';

/** The lists on a site that can be changed. */
type Editable = Partial<Pick<SiteDetail, 'wardens' | 'tenants'>>;

/** What the owner has changed, by site. A list not in here is as it was. */
export type SiteEdits = Readonly<Record<number, Editable>>;

type Store = {
  edits: SiteEdits;
  editSite: (siteId: number, changes: Editable) => void;
};

// Pages that only read can do without a provider: nothing has been changed.
const Context = createContext<Store>({
  edits: {},
  editSite: () => {
    throw new Error('Editing a site needs a SiteEditsProvider above it');
  },
});

/** Holds the session's changes to sites, above every page, so the counts and
 * reports agree with them. There is no backend yet: they are gone on reload. */
export function SiteEditsProvider({ children }: { children: ReactNode }) {
  const [edits, setEdits] = useState<SiteEdits>({});
  const editSite = useCallback(
    (siteId: number, changes: Editable) =>
      setEdits((all) => ({ ...all, [siteId]: { ...all[siteId], ...changes } })),
    []
  );
  const value = useMemo(() => ({ edits, editSite }), [edits, editSite]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useSiteEdits = () => useContext(Context);

export const withEdits = (
  detail: SiteDetail,
  edits: SiteEdits
): SiteDetail => ({
  ...detail,
  ...edits[detail.site.id],
});
