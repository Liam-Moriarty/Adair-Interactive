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

export type Notice = { text: string; seq: number };

type ManagersStore = {
  managers: Manager[];
  sites: SiteName[];
  /** The last change in words, for the list's status line. seq tells a
   * repeated message ("Changes saved." twice) from the one before. */
  notice: Notice | null;
  clearNotice: () => void;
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
  const [notice, setNoticeState] = useState<Notice | null>(null);
  const setNotice = useCallback(
    (text: string) =>
      setNoticeState((prev) => ({ text, seq: (prev?.seq ?? 0) + 1 })),
    []
  );
  const clearNotice = useCallback(() => setNoticeState(null), []);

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
    [managers, setNotice]
  );

  const update = useCallback(
    (manager: Manager) => {
      change(manager.id, () => manager);
      setNotice('Changes saved.');
    },
    [change, setNotice]
  );

  const remove = useCallback(
    (id: number) => {
      const m = managers.find((x) => x.id === id);
      if (!m) return;
      change(id, (x) => removeManager(x, todayIso()));
      setNotice(`${fullName(m)} removed.`);
    },
    [managers, change, setNotice]
  );

  const restore = useCallback(
    (id: number) => {
      const m = managers.find((x) => x.id === id);
      if (!m) return;
      change(id, restoreManager);
      setNotice(`${fullName(m)} restored. Their login is off.`);
    },
    [managers, change, setNotice]
  );

  const value = useMemo(
    () => ({
      managers,
      sites,
      notice,
      clearNotice,
      add,
      update,
      remove,
      restore,
    }),
    [managers, sites, notice, clearNotice, add, update, remove, restore]
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useManagers(): ManagersStore {
  const store = useContext(Context);
  if (!store) throw new Error('useManagers needs a ManagersProvider above it');
  return store;
}
