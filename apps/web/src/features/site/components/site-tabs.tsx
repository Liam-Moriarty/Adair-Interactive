'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export const SITE_TABS = [
  { path: '', label: 'Overview' },
  { path: '/compliance', label: 'Compliance' },
  { path: '/training', label: 'Training' },
  { path: '/diagram-manual', label: 'Diagram & manual' },
  { path: '/building', label: 'Building' },
  { path: '/people', label: 'People' },
  { path: '/documents', label: 'Documents' },
] as const;

/** Each tab is its own page, so this is navigation, not ARIA tabs. */
export function SiteTabs({ siteId }: { siteId: number }) {
  const pathname = usePathname();
  const base = `/sites/${siteId}`;
  return (
    <nav
      aria-label="Site sections"
      className="no-scrollbar -mx-4 overflow-x-auto border-b border-border px-4 md:mx-0 md:px-0"
    >
      <ul className="flex">
        {SITE_TABS.map((tab) => {
          const href = `${base}${tab.path}`;
          const current = pathname === href;
          return (
            <li key={tab.label}>
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'relative flex h-11 items-center px-3 font-display text-base font-semibold whitespace-nowrap',
                  current
                    ? 'text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
