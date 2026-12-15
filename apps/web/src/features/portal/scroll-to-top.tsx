'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Opens each new page at the top, and leaves Back and Forward to restore
 * their own place. Next.js does this only when the new page's first element is
 * out of view, and not at all when it is sticky, as the page bar is. */
export function ScrollToTop() {
  const pathname = usePathname();
  const shown = useRef(pathname);
  const byHistory = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      // Back can also just close a panel on the same page.
      byHistory.current = window.location.pathname !== shown.current;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    if (!byHistory.current) window.scrollTo(0, 0);
    byHistory.current = false;
  }, [pathname]);

  return null;
}
