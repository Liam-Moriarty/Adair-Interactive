import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockSites } from '@/lib/data/mock-sites';
import { SitesView } from './sites-view';

const ALL = { view: 'all' as const, q: '', site: null };
const sites = [...mockSites];
const target = sites.find((s) => s.name.startsWith('Smith & Sons'))!;

// Pretend the screen is at least 1024px wide.
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('min-width: 1024px'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('SitesView on a wide screen', () => {
  it('shows no site panel until a site is chosen', () => {
    render(<SitesView sites={sites} initial={ALL} />);
    expect(screen.queryByRole('region', { name: 'Site details' })).toBeNull();
  });

  it('opens the panel when anywhere on the row is clicked', async () => {
    const user = userEvent.setup();
    render(<SitesView sites={sites} initial={ALL} />);
    const row = screen.getByRole('link', { name: target.name }).closest('li')!;
    await user.click(row.querySelector('svg')!);
    expect(
      screen.getByRole('heading', { name: target.name, level: 2 })
    ).toBeTruthy();
  });

  it('closes the panel with its Close button', async () => {
    const user = userEvent.setup();
    render(<SitesView sites={sites} initial={{ ...ALL, site: target.id }} />);
    await user.click(
      screen.getByRole('button', { name: 'Close site details' })
    );
    expect(screen.queryByRole('region', { name: 'Site details' })).toBeNull();
    expect(window.location.search).not.toContain('site=');
  });

  it('has no suburb index or suburb select', () => {
    render(<SitesView sites={sites} initial={ALL} />);
    expect(screen.queryByRole('navigation', { name: 'Suburbs' })).toBeNull();
    expect(
      screen.queryByRole('combobox', { name: /Jump to suburb/ })
    ).toBeNull();
  });
});

describe('SitesView list', () => {
  it('shows every site in one list in name order, with no suburb headings', () => {
    render(<SitesView sites={sites} initial={ALL} />);
    expect(screen.queryByRole('heading', { name: /Albion Park/ })).toBeNull();
    const names = screen
      .getAllByRole('link')
      .map((a) => a.textContent ?? '')
      .filter((t) => sites.some((s) => s.name === t));
    expect(names).toHaveLength(222);
    expect(names).toEqual(
      [...names].sort((a, b) =>
        a.localeCompare(b, 'en-AU', { sensitivity: 'base' })
      )
    );
  });
});

describe('SitesView rows', () => {
  it('show the suburb with the street, now that there are no suburb headings', () => {
    render(<SitesView sites={sites} initial={ALL} />);
    const row = screen.getByRole('link', { name: target.name }).closest('li')!;
    expect(row.textContent).toContain(target.address.suburb);
  });
});
