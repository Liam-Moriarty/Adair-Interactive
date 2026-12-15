import type { ReactNode } from 'react';
import { TopBar } from '@/features/sites/components/top-bar';

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-360 px-4 focus:outline-none md:px-6 xl:px-8"
      >
        {children}
      </main>
    </>
  );
}
