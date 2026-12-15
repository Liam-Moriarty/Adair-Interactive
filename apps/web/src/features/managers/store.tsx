'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Manager } from '@/lib/data/types';
import { todayIso } from '@/features/site/format';
import { fullName, removeManager, restoreManager } from './logic';

export type SiteName = { id: number; name: string };

type ManagersStore = {
  managers: Manager[];
  sites: SiteName[];
  /** The last change in words, for the list's status line. */
  notice: string | null;
  /** Adds a manager under a new id and returns it. */
  add: (manager: Omit<Manager, 'id'>) => Manager;
  update: (manager: Manager) => void;
  remove: (id: number) => void;
  restore: (id: number) => void;
};

const Context = createContext<ManagersStore | null>(null);

/** Holds the session's managers for the list, add and edit pages. There is no
 * backend yet, so changes live here and are gone on reload (owner, 15 Dec). */
export function ManagersProvider({
  initial,
  sites,
  children,
}: {
  initial: Manager[];
  sites: SiteName[];
  children: ReactNode;
}) {
  const [managers, setManagers] = useState(initial);
  const [notice, setNotice] = useState<string | null>(null);

  const change = useCallback((id: number, next: (m: Manager) => Manager) => {
    setManagers((list) => list.map((m) => (m.id === id ? next(m) : m)));
  }, []);

  const add = useCallback(
    (manager: Omit<Manager, 'id'>) => {
      const id = Math.max(0, ...managers.map((m) => m.id)) + 1;
      const created = { ...manager, id };
      setManagers((list) => [...list, created]);
      setNotice(`${fullName(created)} added.`);
      return created;
    },
    [managers]
  );

  const update = useCallback(
    (manager: Manager) => {
      change(manager.id, () => manager);
      setNotice('Changes saved.');
    },
    [change]
  );

  const remove = useCallback(
    (id: number) => {
      const m = managers.find((x) => x.id === id);
      if (!m) return;
      change(id, (x) => removeManager(x, todayIso()));
      setNotice(`${fullName(m)} removed.`);
    },
    [managers, change]
  );

  const restore = useCallback(
    (id: number) => {
      const m = managers.find((x) => x.id === id);
      if (!m) return;
      change(id, restoreManager);
      setNotice(`${fullName(m)} restored. Their login is off.`);
    },
    [managers, change]
  );

  const value = useMemo(
    () => ({ managers, sites, notice, add, update, remove, restore }),
    [managers, sites, notice, add, update, remove, restore]
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useManagers(): ManagersStore {
  const store = useContext(Context);
  if (!store) throw new Error('useManagers needs a ManagersProvider above it');
  return store;
}
