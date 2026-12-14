import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { mockSites } from '@/lib/data/mock-sites';
import { buildSiteDetail } from '@/lib/data/site-detail';
import { SitesView } from '@/features/sites/components/sites-view';
import { BackToSites, SITES_ADDRESS_KEY } from './back-to-sites';
import { checkLines } from './check-list';
import { SiteTabs } from './site-tabs';

vi.mock('next/navigation', () => ({
  usePathname: () => '/sites/9107/training',
}));

afterEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('Back to Sites', () => {
  it('goes to the plain list when nothing is stored', () => {
    render(<BackToSites />);
    expect(
      screen.getByRole('link', { name: 'Back to Sites' }).getAttribute('href')
    ).toBe('/sites');
  });

  it('returns to the list as the person left it', () => {
    window.sessionStorage.setItem(SITES_ADDRESS_KEY, '?view=complete&q=park');
    render(<BackToSites />);
    expect(
      screen.getByRole('link', { name: 'Back to Sites' }).getAttribute('href')
    ).toBe('/sites?view=complete&q=park');
  });

  it('is fed by the Sites list', () => {
    render(
      <SitesView
        sites={[...mockSites]}
        initial={{ view: 'incomplete', q: '', site: null }}
      />
    );
    expect(window.sessionStorage.getItem(SITES_ADDRESS_KEY)).toBe(
      '?view=incomplete'
    );
  });
});

describe('SiteTabs', () => {
  it('marks the current tab', () => {
    render(<SiteTabs siteId={9107} />);
    expect(
      screen
        .getByRole('link', { name: 'Training' })
        .getAttribute('aria-current')
    ).toBe('page');
    expect(
      screen
        .getByRole('link', { name: 'Overview' })
        .getAttribute('aria-current')
    ).toBeNull();
    expect(screen.getAllByRole('link')).toHaveLength(7);
  });
});

describe('checkLines', () => {
  const today = new Date(2026, 11, 15);

  it('gives four lines that follow the stored checks', () => {
    const site = mockSites.find((s) => s.checks?.training === 'missing')!;
    const lines = checkLines(buildSiteDetail(site, today), '2026-12-15');
    expect(lines.map((l) => l.name)).toEqual([
      'Evacuation diagram',
      'Emergency manual',
      'Training',
      'Exercise',
    ]);
    expect(lines[2]!.status).toBe('missing');
  });

  it('says No data for a site without compliance data', () => {
    const site = mockSites.find((s) => s.checks === null)!;
    const lines = checkLines(buildSiteDetail(site, today), '2026-12-15');
    expect(lines.every((l) => l.status === null && l.text === 'No data')).toBe(
      true
    );
  });
});
