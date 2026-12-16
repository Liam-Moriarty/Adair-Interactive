'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Report } from '@/lib/data/reports';
import { todayIso } from '@/features/site/format';
import type { ReportDraft } from './logic';

type ReportsStore = {
  reports: Report[];
  /** Adds a report made today and returns it. */
  add: (draft: ReportDraft) => Report;
  remove: (id: number) => void;
  /** The last deletion in words, for the list's status line. A new object
   * each time, since two reports can have the same title. */
  notice: { text: string } | null;
  clearNotice: () => void;
};

const Context = createContext<ReportsStore | null>(null);

/** Holds the session's reports. There is no backend yet, so new ones are gone
 * on reload. */
export function ReportsProvider({
  initial,
  children,
}: {
  initial: Report[];
  children: ReactNode;
}) {
  const [reports, setReports] = useState(initial);
  const [notice, setNotice] = useState<{ text: string } | null>(null);

  const add = useCallback(
    (draft: ReportDraft) => {
      const report = {
        ...draft,
        title: draft.title.trim(),
        id: Math.max(0, ...reports.map((r) => r.id)) + 1,
        createdOn: todayIso(),
      };
      setReports((list) => [...list, report]);
      return report;
    },
    [reports]
  );

  const remove = useCallback(
    (id: number) => {
      const report = reports.find((r) => r.id === id);
      if (!report) return;
      setReports((list) => list.filter((r) => r.id !== id));
      setNotice({ text: `${report.title} deleted.` });
    },
    [reports]
  );

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo(
    () => ({ reports, add, remove, notice, clearNotice }),
    [reports, add, remove, notice, clearNotice]
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useReports(): ReportsStore {
  const store = useContext(Context);
  if (!store) throw new Error('useReports needs a ReportsProvider above it');
  return store;
}
