import { afterEach, describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockSites } from '@/lib/data/mock-sites';
import type { Site } from '@/lib/data/types';
import { SitesView } from './sites-view';

// jsdom has no matchMedia, so these tests run the narrow (below 1024px) layout.
const ALL = { view: 'all' as const, q: '', site: null };
const sites = [...mockSites];

afterEach(() => window.history.replaceState(null, '', '/'));

describe('SitesView, after review', () => {
  it('drops the index column when the index is not shown', () => {
    const { container } = render(
      <SitesView sites={sites.slice(0, 5)} initial={ALL} />
    );
    expect(container.querySelector('.sites-layout')?.classList).toContain(
      'no-index'
    );
  });

  it('lists a small portfolio in name order', () => {
    const few = sites.slice(0, 5);
    render(<SitesView sites={few} initial={ALL} />);
    const shown = screen
      .getAllByRole('link')
      .map((a) => a.textContent)
      .filter((t) => few.some((s) => s.name === t));
    expect(shown).toEqual(
      [...few].map((s) => s.name).sort((a, b) => a.localeCompare(b, 'en-AU'))
    );
  });

  it('says how many sites have no data when none is incomplete', () => {
    const complete = sites
      .filter(
        (s) =>
          s.checks?.training === 'met' &&
          s.checks.diagram === 'met' &&
          s.checks.manual === 'met'
      )
      .slice(0, 8);
    const noData = sites.filter((s) => s.checks === null).slice(0, 2);
    render(<SitesView sites={[...complete, ...noData]} initial={ALL} />);
    expect(
      screen.getByText('10 sites, 2 with no compliance data')
    ).toBeTruthy();
  });

  it('forgets a chosen site that is not in the result', async () => {
    const user = userEvent.setup();
    const target = sites.find((s) => s.name.startsWith('Smith & Sons'))!;
    render(
      <SitesView
        sites={sites}
        initial={{ ...ALL, q: 'zzz', site: target.id }}
      />
    );
    expect(window.location.search).not.toContain('site=');
    await user.click(
      screen.getAllByRole('button', { name: 'Clear search' })[0]!
    );
    expect(screen.queryByRole('region', { name: 'Site details' })).toBeNull();
  });

  it('moves focus into the panel and back to the row on a narrow screen', async () => {
    const user = userEvent.setup();
    const target = sites.find((s) => s.name.startsWith('Smith & Sons'))!;
    render(<SitesView sites={sites} initial={ALL} />);
    await user.click(screen.getByRole('link', { name: target.name }));
    expect(document.activeElement).toBe(
      screen.getByRole('heading', { name: target.name })
    );
    await user.click(screen.getByRole('button', { name: 'Back to sites' }));
    expect(document.activeElement).toBe(
      screen.getByRole('link', { name: target.name })
    );
  });

  it('closes the panel with the browser Back button on a narrow screen', async () => {
    const user = userEvent.setup();
    const target: Site = sites.find((s) => s.name.startsWith('Smith & Sons'))!;
    render(<SitesView sites={sites} initial={ALL} />);
    const before = window.history.length;
    await user.click(screen.getByRole('link', { name: target.name }));
    expect(window.history.length).toBe(before + 1);
    act(() => {
      window.history.replaceState(null, '', '/sites');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByRole('region', { name: 'Site details' })).toBeNull();
  });
});
