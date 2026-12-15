import type { ReactNode } from 'react';
import { getManagers } from '@/lib/data/managers';
import { getSites } from '@/lib/data/sites';
import { ManagersProvider } from '@/features/managers/store';

// One store for the list, add and edit pages, so changes carry between them
// during the session (there is no backend yet; owner, 15 Dec).
export default async function ManagersLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [managers, sites] = await Promise.all([getManagers(), getSites()]);
  return (
    <ManagersProvider
      initial={managers}
      sites={sites.map((s) => ({ id: s.id, name: s.name }))}
    >
      {children}
    </ManagersProvider>
  );
}
