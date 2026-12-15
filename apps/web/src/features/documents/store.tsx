'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CompanyDocument } from '@/lib/data/company-documents';
import { todayIso } from '@/features/site/format';
import type { NewDocument } from './logic';

type DocumentsStore = {
  documents: CompanyDocument[];
  add: (files: NewDocument[]) => void;
};

const Context = createContext<DocumentsStore | null>(null);

/** Holds the session's company documents. There is no backend yet, so an
 * upload lives here by name and size only, and is gone on reload. */
export function DocumentsProvider({
  initial,
  children,
}: {
  initial: CompanyDocument[];
  children: ReactNode;
}) {
  const [documents, setDocuments] = useState(initial);
  const add = useCallback(
    (files: NewDocument[]) =>
      setDocuments((list) => {
        const last = Math.max(0, ...list.map((d) => d.id));
        const addedOn = todayIso();
        return [
          ...list,
          ...files.map((f, i) => ({ ...f, id: last + 1 + i, addedOn })),
        ];
      }),
    []
  );
  const value = useMemo(() => ({ documents, add }), [documents, add]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useDocuments(): DocumentsStore {
  const store = useContext(Context);
  if (!store)
    throw new Error('useDocuments needs a DocumentsProvider above it');
  return store;
}
