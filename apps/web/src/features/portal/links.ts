import {
  BookOpen,
  Building2,
  ChartColumn,
  CircleHelp,
  FileText,
  FireExtinguisher,
  Globe,
  GraduationCap,
  Newspaper,
  CalendarPlus,
  RectangleGoggles,
  Users,
  type LucideIcon,
} from 'lucide-react';

export type PortalLink = { label: string; icon: LucideIcon; href: string };

const slug = (label: string) => label.toLowerCase().replace(/ /g, '-');

/** Nothing behind it yet: opens the Coming soon page under its own name. */
const soon = (label: string, icon: LucideIcon): PortalLink => ({
  label,
  icon,
  href: `/coming-soon/${slug(label)}`,
});

export const SECTIONS: readonly PortalLink[] = [
  { label: 'Sites', icon: Building2, href: '/sites' },
  { label: 'Managers', icon: Users, href: '/managers' },
  { label: 'Documents', icon: FileText, href: '/documents' },
  { label: 'Reports', icon: ChartColumn, href: '/reports' },
  { label: 'Knowledge base', icon: BookOpen, href: '/knowledge-base' },
];

/** The current portal's side links, in its order. They go to Coming soon for
 * now (owner, 16 Dec 2026). */
export const ADAIR_LINKS: readonly PortalLink[] = [
  soon('Brochures', Newspaper),
  soon('Adair website', Globe),
  soon('Adair College', GraduationCap),
  soon('Booking training', CalendarPlus),
  soon('Virtual reality', RectangleGoggles),
  soon('Equipment', FireExtinguisher),
  soon('User guide', CircleHelp),
];

export const CONTACT_HREF = '/coming-soon/contact-us';
export const ACCOUNT_HREF = '/coming-soon/my-account';
export const LOG_OUT_HREF = '/coming-soon/log-out';

const TITLES = new Map(
  [
    ...[...SECTIONS, ...ADAIR_LINKS]
      .filter((l) => l.href.startsWith('/coming-soon/'))
      .map((l) => l.label),
    'Contact us',
    'My account',
    'Log out',
  ].map((label) => [slug(label), label])
);

/** The heading for /coming-soon/{page}; undefined when there is no such
 * page. */
export const comingSoonTitle = (page: string) => TITLES.get(page);
