'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  BookOpen,
  Building2,
  ChartColumn,
  FileText,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useCollapsed } from './use-collapsed';

type Section = { label: string; icon: LucideIcon; href?: string };

/** A section without an address is not built yet. */
const SECTIONS: readonly Section[] = [
  { label: 'Sites', icon: Building2, href: '/sites' },
  { label: 'Managers', icon: Users, href: '/managers' },
  { label: 'Documents', icon: FileText, href: '/documents' },
  { label: 'Reports', icon: ChartColumn },
  { label: 'Knowledge base', icon: BookOpen },
];

/** wide: icon beside the name. rail: name under the icon. auto: a rail that
 * widens from 1280px. */
type Layout = 'wide' | 'rail' | 'auto';

const ITEM: Record<Layout, string> = {
  wide: 'flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-base',
  rail: 'flex flex-col items-center gap-1 rounded-md px-1 py-2 text-center text-xs',
  auto: 'flex flex-col items-center gap-1 rounded-md px-1 py-2 text-center text-xs xl:min-h-11 xl:flex-row xl:gap-3 xl:px-3 xl:text-left xl:text-base',
};

const BUTTON =
  'flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground';

function Sections({
  layout,
  onNavigate,
}: {
  layout: Layout;
  onNavigate?: () => void;
}) {
  // A section stays highlighted across its whole area, but is the current
  // page only on its list; inside a site or a form the page says where you
  // are.
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      <ul className="space-y-1">
        {SECTIONS.map(({ label, icon: Icon, href }) => {
          const content = (
            <>
              <Icon
                className="size-5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{label}</span>
            </>
          );
          const item = `${ITEM[layout]} font-display font-semibold`;
          const inArea =
            href && (pathname === href || pathname.startsWith(`${href}/`));
          return (
            <li key={label}>
              {href ? (
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={pathname === href ? 'page' : undefined}
                  className={
                    inArea
                      ? `${item} bg-muted text-primary selected-marker`
                      : `${item} text-muted-foreground hover:bg-muted hover:text-foreground`
                  }
                >
                  {content}
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  title="Not built yet"
                  className={`${item} cursor-not-allowed text-ink-subtle opacity-75`}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function FullLogo({ className }: { className: string }) {
  return (
    <Image
      src="/brand/adair-interactive-logo.png"
      alt="Adair Interactive"
      width={976}
      height={301}
      priority
      className={className}
    />
  );
}

function Mark({ className }: { className: string }) {
  return (
    <Image
      src="/brand/ai-mark.png"
      alt="Adair Interactive"
      width={250}
      height={301}
      priority
      className={className}
    />
  );
}

/** The portal's navigation: a sidebar from 768px, and below that a bar with a
 * button that opens it as a menu. */
export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useCollapsed();
  // Open only on the page it was opened on, so it closes when the page
  // changes, by the browser's Back button too.
  const [openOn, setOpenOn] = useState<string | null>(null);

  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>

      <header className="flex h-14 items-center gap-2 border-b border-border bg-surface px-2 md:hidden">
        <Sheet
          open={openOn === pathname}
          onOpenChange={(open) => setOpenOn(open ? pathname : null)}
        >
          <SheetTrigger aria-label="Open menu" className={BUTTON}>
            <Menu className="size-6" strokeWidth={1.75} aria-hidden="true" />
          </SheetTrigger>
          <SheetContent
            side="left"
            showCloseButton={false}
            className="gap-4 p-3"
          >
            <div className="flex items-center justify-between pl-3">
              <FullLogo className="h-8 w-auto" />
              <SheetClose aria-label="Close menu" className={BUTTON}>
                <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </SheetClose>
            </div>
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Sections layout="wide" onNavigate={() => setOpenOn(null)} />
          </SheetContent>
        </Sheet>
        <Link href="/sites" className="rounded-sm">
          <Mark className="h-8 w-auto" />
        </Link>
      </header>

      <aside
        className={
          collapsed
            ? 'sticky top-0 hidden h-dvh w-22 shrink-0 flex-col overflow-y-auto border-r border-border bg-surface px-2 py-4 md:flex'
            : 'sticky top-0 hidden h-dvh w-22 shrink-0 flex-col overflow-y-auto border-r border-border bg-surface px-2 py-4 md:flex xl:w-60 xl:px-3'
        }
      >
        <Link
          href="/sites"
          className={
            collapsed
              ? 'mb-6 self-center rounded-sm'
              : 'mb-6 self-center rounded-sm xl:ml-3 xl:self-start'
          }
        >
          {!collapsed && <FullLogo className="hidden h-9 w-auto xl:block" />}
          <Mark className={collapsed ? 'h-9 w-auto' : 'h-9 w-auto xl:hidden'} />
        </Link>
        <Sections layout={collapsed ? 'rail' : 'auto'} />
        {/* Below 1280px the sidebar is always a rail, so there is nothing to
            collapse. */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={`mt-auto hidden text-muted-foreground hover:bg-muted hover:text-foreground xl:flex ${
            collapsed
              ? 'flex-col items-center gap-1 rounded-md px-1 py-2 text-center text-xs'
              : 'min-h-11 items-center gap-3 rounded-md px-3 text-sm'
          }`}
        >
          {collapsed ? (
            <PanelLeftOpen
              className="size-5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <PanelLeftClose
              className="size-5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
          {collapsed ? 'Expand' : 'Collapse'}{' '}
          <span className="sr-only">menu</span>
        </button>
      </aside>
    </>
  );
}
