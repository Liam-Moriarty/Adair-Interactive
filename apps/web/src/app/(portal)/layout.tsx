import type { ReactNode } from 'react';
import { NotificationsProvider } from '@/features/portal/notifications';
import { ScrollToTop } from '@/features/portal/scroll-to-top';
import { Sidebar } from '@/features/portal/sidebar';
import { getCompanyDocuments } from '@/lib/data/company-documents';
import { getNotifications } from '@/lib/data/notifications';
import { getManagers } from '@/lib/data/managers';
import { getSites } from '@/lib/data/sites';
import { DocumentsProvider } from '@/features/documents/store';
import { ManagersProvider } from '@/features/managers/store';

// The managers, documents and notifications sit here, above every page, so changes
// last while the owner visits another page and comes back. They are still lost
// on reload: there is no backend yet (owner, 15 Dec).
export default async function PortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [managers, sites, documents, notifications] = await Promise.all([
    getManagers(),
    getSites(),
    getCompanyDocuments(),
    getNotifications(),
  ]);
  return (
    <ManagersProvider
      initial={managers}
      sites={sites.map((s) => ({ id: s.id, name: s.name }))}
    >
      <DocumentsProvider initial={documents}>
        <NotificationsProvider notifications={notifications}>
          <div className="md:flex">
            <ScrollToTop />
            <Sidebar />
            {/* min-w-0 lets wide tables scroll inside it, not push it wider. */}
            <div className="min-w-0 flex-1">
              <main
                id="main"
                tabIndex={-1}
                className="page-frame focus:outline-none"
              >
                {children}
              </main>
            </div>
          </div>
        </NotificationsProvider>
      </DocumentsProvider>
    </ManagersProvider>
  );
}
