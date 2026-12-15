import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NotificationsProvider } from './notifications';
import { PageBar } from './page-bar';

const path = vi.hoisted(() => ({ current: '/sites' }));
vi.mock('next/navigation', () => ({ usePathname: () => path.current }));

const NOTICES = [
  {
    id: 'a',
    kind: 'Warden training',
    date: '2026-12-18',
    siteId: 8409,
    siteName: 'Harbourside',
  },
];

const bar = (notices = NOTICES) => (
  <NotificationsProvider notifications={notices}>
    <PageBar title="Sites" subtitle="222 sites" />
  </NotificationsProvider>
);

describe('PageBar', () => {
  it('names the page', () => {
    render(bar());
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sites' })
    ).toBeDefined();
    expect(screen.getByText('222 sites')).toBeDefined();
  });

  it('counts new notifications until they are opened', async () => {
    const user = userEvent.setup();
    render(bar());
    await user.click(
      screen.getByRole('button', { name: 'Notifications, 1 new' })
    );
    const list = await screen.findByRole('dialog', { name: 'Notifications' });
    const link = within(list).getByRole('link');
    expect(link.textContent).toContain('Warden training on 18 Dec 2026');
    expect(link.getAttribute('href')).toBe('/sites/8409/training');
    await user.keyboard('{Escape}');
    expect(
      await screen.findByRole('button', { name: 'Notifications' })
    ).toBeDefined();
  });

  it('says so when there are none', async () => {
    const user = userEvent.setup();
    render(bar([]));
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(await screen.findByText('No notifications.')).toBeDefined();
  });

  it('opens the account menu', async () => {
    const user = userEvent.setup();
    render(bar());
    await user.click(screen.getByRole('button', { name: /Robin Hale/ }));
    const item = await screen.findByRole('menuitem', { name: 'My account' });
    expect(item.getAttribute('href')).toBe('/coming-soon/my-account');
    expect(
      screen.getByRole('menuitem', { name: 'Log out' }).getAttribute('href')
    ).toBe('/coming-soon/log-out');
  });

  it('opens the menu on phones and closes it when the page changes', async () => {
    path.current = '/sites';
    const user = userEvent.setup();
    const { rerender } = render(bar());
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = screen.getByRole('dialog', { name: 'Menu' });
    expect(within(menu).getByRole('link', { name: 'Managers' })).toBeDefined();
    path.current = '/managers';
    rerender(bar());
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
    );
  });
});
