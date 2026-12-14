import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockSites } from '@/lib/data/mock-sites';
import { SitesView } from './sites-view';

const ALL = { view: 'all' as const, q: '', site: null };
const sites = [...mockSites];

describe('SitesView', () => {
  it('sums up the portfolio in one sentence', () => {
    render(<SitesView sites={sites} initial={ALL} />);
    expect(
      screen.getByText('222 sites, 169 with a check missing')
    ).toBeTruthy();
  });

  it('narrows the list as the person types', async () => {
    const user = userEvent.setup();
    render(<SitesView sites={sites} initial={ALL} />);
    await user.type(
      screen.getByRole('searchbox', { name: 'Search sites' }),
      'harbourside business park, building c'
    );
    expect(screen.getByText('Showing 1 of 222 sites')).toBeTruthy();
    expect(window.location.search).toContain('q=harbourside');
  });

  it('shows only the sites missing training when its total is pressed', async () => {
    const user = userEvent.setup();
    render(<SitesView sites={sites} initial={ALL} />);
    const total = screen.getByRole('button', {
      name: 'Training: 148 sites missing it',
    });
    await user.click(total);
    expect(total.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Showing 148 of 222 sites')).toBeTruthy();
    await user.click(total);
    expect(total.getAttribute('aria-pressed')).toBe('false');
  });

  it('says so when a view and a search match nothing', async () => {
    const user = userEvent.setup();
    render(<SitesView sites={sites} initial={{ ...ALL, view: 'complete' }} />);
    await user.type(
      screen.getByRole('searchbox', { name: 'Search sites' }),
      'zzz no such site'
    );
    expect(
      screen.getByRole('heading', { name: 'No sites match' })
    ).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Show all sites' }));
    expect(
      screen.getByText('222 sites, 169 with a check missing')
    ).toBeTruthy();
  });

  it('opens a site in the panel when its name is chosen', async () => {
    const user = userEvent.setup();
    const target = sites.find((s) => s.name.startsWith('Smith & Sons'))!;
    render(<SitesView sites={sites} initial={ALL} />);
    await user.click(screen.getByRole('link', { name: target.name }));
    const panel = screen.getByRole('region', { name: 'Site details' });
    expect(
      within(panel).getByRole('heading', { name: target.name })
    ).toBeTruthy();
    expect(
      within(panel)
        .getByRole('link', { name: 'Open site' })
        .getAttribute('href')
    ).toBe(`/sites/${target.id}`);
  });

  it('keeps a small portfolio simple', () => {
    render(<SitesView sites={sites.slice(0, 5)} initial={ALL} />);
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(
      screen.queryByRole('button', { name: /sites missing it/ })
    ).toBeNull();
    expect(screen.getByRole('button', { name: /Export CSV/ })).toBeTruthy();
  });
});
