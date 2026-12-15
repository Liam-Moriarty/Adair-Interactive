'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NOT_BUILT = ['Managers', 'Documents', 'Reports', 'Knowledge base'];

export function TopBar() {
  // Underlined across the whole Sites area, but only the list itself is the
  // current page; inside a site the tabs say which page is current.
  const onList = usePathname() === '/sites';
  return (
    <header className="border-b border-border bg-surface">
      <a
        href="#main"
        className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-360 items-center gap-8 px-4 md:h-16 md:px-6 xl:px-8">
        <Link href="/sites" className="shrink-0 rounded-sm">
          <Image
            src="/brand/adair-interactive-logo.png"
            alt="Adair Interactive"
            width={976}
            height={301}
            priority
            className="hidden h-8 w-auto lg:block"
          />
          <Image
            src="/brand/ai-mark.png"
            alt="Adair Interactive"
            width={250}
            height={301}
            priority
            className="h-8 w-auto lg:hidden"
          />
        </Link>
        <nav
          aria-label="Main"
          className="flex h-full min-w-0 items-stretch overflow-x-auto"
        >
          <Link
            href="/sites"
            aria-current={onList ? 'page' : undefined}
            className="relative flex items-center px-3 font-display text-base font-semibold text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-primary"
          >
            Sites
          </Link>
          {NOT_BUILT.map((label) => (
            <span
              key={label}
              aria-disabled="true"
              title="Not built yet"
              className="hidden cursor-not-allowed items-center px-3 font-display text-base font-semibold whitespace-nowrap text-ink-subtle opacity-75 md:flex"
            >
              {label}
            </span>
          ))}
        </nav>
      </div>
    </header>
  );
}
