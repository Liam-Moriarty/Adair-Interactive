import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ScrollToTop } from './scroll-to-top';

const path = vi.hoisted(() => ({ current: '/sites' }));
vi.mock('next/navigation', () => ({ usePathname: () => path.current }));

const scrollTo = vi.fn();

beforeEach(() => {
  path.current = '/sites';
  window.history.replaceState(null, '', '/sites');
  scrollTo.mockReset();
  vi.stubGlobal('scrollTo', scrollTo);
});

/** Moves the address first, then the page, as a navigation does. */
function goTo(next: string, back = false) {
  window.history.replaceState(null, '', next);
  if (back) window.dispatchEvent(new PopStateEvent('popstate'));
  path.current = next.split('?')[0]!;
}

describe('ScrollToTop', () => {
  it('opens a new page at the top, but leaves the first one alone', () => {
    const { rerender } = render(<ScrollToTop />);
    expect(scrollTo).not.toHaveBeenCalled();
    goTo('/sites/8409');
    rerender(<ScrollToTop />);
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('keeps the place when going Back', () => {
    const { rerender } = render(<ScrollToTop />);
    goTo('/managers', true);
    rerender(<ScrollToTop />);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('still opens the next page at the top after Back closed a panel', () => {
    const { rerender } = render(<ScrollToTop />);
    goTo('/sites?q=a', true); // same page: only the panel closed
    rerender(<ScrollToTop />);
    goTo('/managers');
    rerender(<ScrollToTop />);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});
