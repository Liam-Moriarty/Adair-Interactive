'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useState } from 'react';
import {
  ChevronDown,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  X,
} from 'lucide-react';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ADAIR_LINKS, CONTACT_HREF, SECTIONS, type PortalLink } from './links';
import { useCollapsed } from './use-collapsed';

/** wide: icon beside the name. rail: name under the icon. auto: a rail that
 * widens from 1280px. */
type Layout = 'wide' | 'rail' | 'auto';

const STYLES: Record<
  Layout,
  { item: string; arrow: string; wideOnly: string; railOnly: string }
> = {
  wide: {
    item: 'flex min-h-11 items-center gap-3 rounded-full px-4 text-sm',
    arrow: 'ml-auto',
    wideOnly: '',
    railOnly: 'hidden',
  },
  rail: {
    item: 'flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs',
    arrow: '',
    wideOnly: 'hidden',
    railOnly: '',
  },
  auto: {
    item: 'flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs xl:min-h-10 xl:flex-row xl:gap-3 xl:rounded-full xl:px-4 xl:py-0 xl:text-left xl:text-sm',
    arrow: 'xl:ml-auto',
    wideOnly: 'hidden xl:block',
    railOnly: 'xl:hidden',
  },
};

const ICON_BUTTON =
  'flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground';

const PHONE = '1300 213 000';

type NavProps = { layout: Layout; onNavigate?: () => void };

function Items({
  links,
  layout,
  onNavigate,
}: NavProps & { links: readonly PortalLink[] }) {
  // A section stays highlighted across its whole area, but is the current
  // page only on its list; inside a site or a form the page says where you
  // are.
  const pathname = usePathname();
  return (
    <ul className="space-y-0.5">
      {links.map(({ label, icon: Icon, href }) => {
        const inArea = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={pathname === href ? 'page' : undefined}
              className={
                inArea
                  ? `${STYLES[layout].item} bg-muted font-medium text-foreground`
                  : `${STYLES[layout].item} text-muted-foreground hover:bg-background hover:text-foreground`
              }
            >
              <Icon
                className={
                  inArea ? 'size-5 shrink-0 text-primary' : 'size-5 shrink-0'
                }
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Navigation({ layout, onNavigate }: NavProps) {
  const [open, setOpen] = useState(true);
  const listId = useId();
  return (
    <nav aria-label="Main">
      <Items links={SECTIONS} layout={layout} onNavigate={onNavigate} />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen(!open)}
        className={`${STYLES[layout].item} mt-5 mb-0.5 w-full font-medium text-foreground hover:bg-background`}
      >
        <span>Adair links</span>
        <ChevronDown
          className={`size-4 shrink-0 ${STYLES[layout].arrow} ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div id={listId}>
          <Items links={ADAIR_LINKS} layout={layout} onNavigate={onNavigate} />
        </div>
      )}
    </nav>
  );
}

function ContactCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="rounded-2xl bg-primary p-3 text-primary-foreground">
      <p className="px-1 text-sm font-medium">Need a hand?</p>
      <Link
        href={CONTACT_HREF}
        onClick={onNavigate}
        className="mt-3 flex min-h-11 md:min-h-10 items-center justify-center gap-2 rounded-full bg-surface px-4 text-sm font-medium text-primary hover:bg-muted focus-visible:outline-primary-foreground"
      >
        <Phone className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Contact us
      </Link>
      <a
        href={`tel:${PHONE.replace(/ /g, '')}`}
        className="mt-1 flex min-h-11 md:min-h-8 items-center justify-center rounded-full text-sm tabular-nums hover:underline focus-visible:outline-primary-foreground"
      >
        {PHONE}
      </a>
    </div>
  );
}

/** How to reach Adair. */
function Contact({ layout, onNavigate }: NavProps) {
  const { wideOnly, railOnly } = STYLES[layout];
  return (
    <>
      <div className={wideOnly}>
        <ContactCard onNavigate={onNavigate} />
      </div>
      <div className={railOnly}>
        <Items
          links={[{ label: 'Contact us', icon: Phone, href: CONTACT_HREF }]}
          layout="rail"
          onNavigate={onNavigate}
        />
      </div>
    </>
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

/** Below 768px, where there is no sidebar: a button that opens it as a
 * menu. */
export function PhoneMenu() {
  const pathname = usePathname();
  // Open only on the page it was opened on, so it closes when the page
  // changes, by the browser's Back button too.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const closeMenu = () => setOpenOn(null);
  return (
    <Sheet
      open={openOn !== null && openOn === pathname}
      onOpenChange={(open) => setOpenOn(open ? pathname : null)}
    >
      <SheetTrigger
        aria-label="Open menu"
        className={`${ICON_BUTTON} shrink-0 md:hidden`}
      >
        <Menu className="size-6" strokeWidth={1.75} aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="gap-3 p-3">
        <div className="flex items-center justify-between pl-4">
          <FullLogo className="h-8 w-auto" />
          <SheetClose aria-label="Close menu" className={ICON_BUTTON}>
            <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </SheetClose>
        </div>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-0.5">
          <Navigation layout="wide" onNavigate={closeMenu} />
        </div>
        <Contact layout="wide" onNavigate={closeMenu} />
      </SheetContent>
    </Sheet>
  );
}

/** The portal's navigation from 768px. Below that, PhoneMenu. */
export function Sidebar() {
  const [collapsed, setCollapsed] = useCollapsed();
  // Set by the first toggle, so a remembered choice doesn't play on load.
  const [toggled, setToggled] = useState(false);
  const layout: Layout = collapsed ? 'rail' : 'auto';
  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>

      <aside
        className={
          collapsed
            ? `sticky top-0 hidden print:hidden h-dvh w-22 shrink-0 overflow-hidden border-r border-border bg-surface md:block ${toggled ? 'sidebar-slide' : ''}`
            : `sticky top-0 hidden print:hidden h-dvh w-22 shrink-0 overflow-hidden border-r border-border bg-surface md:block xl:w-64 ${toggled ? 'sidebar-slide' : ''}`
        }
      >
        {/* Already at its final width while the sidebar slides, so names are
            uncovered instead of rewrapping on the way. */}
        <div
          className={
            collapsed
              ? `flex h-full w-22 flex-col gap-3 px-2 py-3 ${toggled ? 'sidebar-fade-rail' : ''}`
              : `flex h-full w-22 flex-col gap-3 px-2 py-3 xl:w-64 xl:px-3 ${toggled ? 'sidebar-fade-wide' : ''}`
          }
        >
          <div
            className={
              collapsed
                ? 'flex flex-col items-center gap-2 pt-1'
                : 'flex flex-col items-center gap-2 pt-1 xl:flex-row xl:justify-between xl:pl-4'
            }
          >
            <Link href="/sites" className="rounded-sm">
              {!collapsed && (
                <FullLogo className="hidden h-9 w-auto xl:block" />
              )}
              <Mark
                className={collapsed ? 'h-9 w-auto' : 'h-9 w-auto xl:hidden'}
              />
            </Link>
            {/* Below 1280px the sidebar is always a rail, so there is nothing
              to collapse. */}
            <button
              type="button"
              aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
              title={collapsed ? 'Expand menu' : 'Collapse menu'}
              onClick={() => {
                setToggled(true);
                setCollapsed(!collapsed);
              }}
              className="hidden size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground xl:flex"
            >
              <CollapseIcon
                className="size-5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>
          {/* The links scroll between the logo and the card on short screens,
            without a scrollbar, which would squeeze the rail.
            p-0.5 leaves room for the focus ring. */}
          <div className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-0.5">
            <Navigation layout={layout} />
          </div>
          <Contact layout={layout} />
        </div>
      </aside>
    </>
  );
}
