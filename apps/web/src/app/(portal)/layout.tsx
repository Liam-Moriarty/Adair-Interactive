import type { ReactNode } from 'react';
import { TopBar } from '@/features/sites/components/top-bar';
import { getManagers } from '@/lib/data/managers';
import { getSites } from '@/lib/data/sites';
import { ManagersProvider } from '@/features/managers/store';

// The managers store sits here, above Sites and Managers, so changes made on
// the Managers page last while the owner visits a site and comes back. They
// are still lost on reload: there is no backend yet (owner, 15 Dec).
export default async function PortalLayout({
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
      <TopBar />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-360 px-4 focus:outline-none md:px-6 xl:px-8"
      >
        {children}
      </main>
    </ManagersProvider>
  );
}
