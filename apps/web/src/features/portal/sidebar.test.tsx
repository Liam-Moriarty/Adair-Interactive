import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('shows the sections that are not built, but not as links', () => {
    render(<Sidebar />);
    expect(screen.getByText('Reports')).toBeDefined();
    expect(screen.queryByRole('link', { name: 'Reports' })).toBeNull();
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
