import type { ReactNode } from 'react';
import { Sidebar } from '@/features/portal/sidebar';
import { getCompanyDocuments } from '@/lib/data/company-documents';
import { getManagers } from '@/lib/data/managers';
import { getSites } from '@/lib/data/sites';
import { DocumentsProvider } from '@/features/documents/store';
import { ManagersProvider } from '@/features/managers/store';

// The managers and documents stores sit here, above every page, so changes
// last while the owner visits another page and comes back. They are still lost
// on reload: there is no backend yet (owner, 15 Dec).
export default async function PortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [managers, sites, documents] = await Promise.all([
    getManagers(),
    getSites(),
    getCompanyDocuments(),
  ]);
  return (
    <ManagersProvider
      initial={managers}
      sites={sites.map((s) => ({ id: s.id, name: s.name }))}
    >
      <DocumentsProvider initial={documents}>
        <div className="md:flex">
          <Sidebar />
          {/* min-w-0 lets wide tables scroll inside it, not push it wider. */}
          <div className="min-w-0 flex-1">
            <main
              id="main"
              tabIndex={-1}
              className="mx-auto max-w-360 px-4 focus:outline-none md:px-6 xl:px-8"
            >
              {children}
            </main>
          </div>
        </div>
      </DocumentsProvider>
    </ManagersProvider>
  );
}
