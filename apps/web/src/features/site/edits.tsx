'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { SiteDetail, Warden } from '@/lib/data/site-detail';

/** What the owner has changed, by site. A site not in here is as it was. */
export type SiteEdits = Readonly<Record<number, { wardens: Warden[] }>>;

type Store = {
  edits: SiteEdits;
  setWardens: (siteId: number, wardens: Warden[]) => void;
};

// Pages that only read can do without a provider: nothing has been changed.
const Context = createContext<Store>({
  edits: {},
  setWardens: () => {
    throw new Error('Editing a site needs a SiteEditsProvider above it');
  },
});

/** Holds the session's changes to sites, above every page, so the counts and
 * reports agree with them. There is no backend yet: they are gone on reload. */
export function SiteEditsProvider({ children }: { children: ReactNode }) {
  const [edits, setEdits] = useState<SiteEdits>({});
  const setWardens = useCallback(
    (siteId: number, wardens: Warden[]) =>
      setEdits((all) => ({ ...all, [siteId]: { wardens } })),
    []
  );
  const value = useMemo(() => ({ edits, setWardens }), [edits, setWardens]);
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
