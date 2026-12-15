import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { comingSoonTitle } from './links';
import { Sidebar } from './sidebar';

const path = vi.hoisted(() => ({ current: '/sites' }));
vi.mock('next/navigation', () => ({ usePathname: () => path.current }));

beforeEach(() => {
  path.current = '/sites';
  window.localStorage.clear();
});

const current = (name: string) =>
  screen.getByRole('link', { name }).getAttribute('aria-current');

describe('Sidebar', () => {
  it.each([
    ['/sites', 'Sites'],
    ['/managers', 'Managers'],
    ['/documents', 'Documents'],
  ])('links to %s and marks only it current', (href, name) => {
    path.current = href;
    render(<Sidebar />);
    expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(href);
    const marked = ['Sites', 'Managers', 'Documents'].filter(
      (n) => current(n) === 'page'
    );
    expect(marked).toEqual([name]);
  });

  it('marks nothing current inside a site or a form', () => {
    path.current = '/managers/new';
    render(<Sidebar />);
    expect(current('Managers')).toBeNull();
  });

  it('sends the sections and links that are not ready to Coming soon', () => {
    render(<Sidebar />);
    const href = (name: string) =>
      screen.getAllByRole('link', { name })[0]!.getAttribute('href');
    expect(href('Reports')).toBe('/coming-soon/reports');
    expect(href('Knowledge base')).toBe('/coming-soon/knowledge-base');
    for (const link of [
      'Brochures',
      'Adair website',
      'Adair College',
      'Booking training',
      'Virtual reality',
      'Equipment',
      'User guide',
      'Contact us',
      'Log out',
    ])
      expect(href(link)).toBe(
        `/coming-soon/${link.toLowerCase().replace(/ /g, '-')}`
      );
  });

  it('gives every Coming soon link a page with its name', () => {
    render(<Sidebar />);
    const slugs = screen
      .getAllByRole('link')
      .map((a) => a.getAttribute('href')!)
      .filter((h) => h.startsWith('/coming-soon/'))
      .map((h) => h.split('/')[2]!);
    expect(slugs.length).toBeGreaterThanOrEqual(11);
    for (const slug of slugs) expect(comingSoonTitle(slug)).toBeDefined();
    expect(comingSoonTitle('nonsense')).toBeUndefined();
  });

  it('folds the Adair links away and back', async () => {
    const user = userEvent.setup();
    render(<Sidebar />);
    const toggle = screen.getByRole('button', { name: 'Adair links' });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Brochures' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Sites' })).toBeDefined();
    await user.click(toggle);
    expect(screen.getByRole('link', { name: 'Brochures' })).toBeDefined();
  });

  it('remembers that it was collapsed', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Sidebar />);
    await user.click(screen.getByRole('button', { name: 'Collapse menu' }));
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeDefined();
    unmount();
    render(<Sidebar />);
    await user.click(screen.getByRole('button', { name: 'Expand menu' }));
    expect(screen.getByRole('button', { name: 'Collapse menu' })).toBeDefined();
  });

  it('opens as a menu on phones and closes when the page changes', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Sidebar />);
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = screen.getByRole('dialog', { name: 'Menu' });
    expect(within(menu).getByRole('link', { name: 'Managers' })).toBeDefined();
    path.current = '/managers';
    rerender(<Sidebar />);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
