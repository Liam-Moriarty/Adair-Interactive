import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockManagers } from '@/lib/data/mock-managers';
import { mockSites } from '@/lib/data/mock-sites';
import { PERMISSIONS } from '@/lib/data/permissions';
import { filterManagers, fullName } from '../logic';
import { ManagersProvider, useManagers } from '../store';
import { useState } from 'react';
import type { ManagersUrlState } from '../url-state';
import { ManagersView } from './managers-view';

vi.mock('next/navigation', () => ({
  usePathname: () => '/managers',
  useSearchParams: () => null,
  useRouter: () => ({ push: vi.fn() }),
}));

afterEach(() => window.history.replaceState(null, '', '/'));

const first = filterManagers(mockManagers, 'all', '')[0]!;

function setup(initial: Partial<ManagersUrlState> = {}) {
  render(
    <ManagersProvider
      initial={structuredClone([...mockManagers])}
      sites={mockSites.map((s) => ({ id: s.id, name: s.name }))}
    >
      <ManagersView
        initial={{ view: 'all', q: '', manager: null, ...initial }}
      />
    </ManagersProvider>
  );
  return userEvent.setup();
}

const rows = () =>
  within(screen.getByRole('list', { name: 'Managers' })).getAllByRole(
    'listitem'
  );

describe('ManagersView', () => {
  it('finds a manager by email', async () => {
    const user = setup();
    await user.type(
      screen.getByRole('searchbox', { name: 'Search managers' }),
      first.email
    );
    expect(rows()).toHaveLength(1);
    expect(rows()[0]!.textContent).toContain(fullName(first));
  });

  it('filters by login state with counts on the chips', async () => {
    const user = setup();
    const off = mockManagers.filter((m) => !m.loginEnabled).length;
    await user.click(
      screen.getByRole('button', { name: new RegExp(`^Login off ${off}$`) })
    );
    expect(rows()).toHaveLength(off);
  });

  it('opens a panel with the manager’s sites and permissions', async () => {
    const user = setup();
    await user.click(screen.getByRole('link', { name: fullName(first) }));
    const panel = screen.getByRole('region', { name: 'Manager details' });
    const site = mockSites
      .filter((s) => first.siteIds.includes(s.id))
      .sort((a, b) => a.name.localeCompare(b.name, 'en-AU'))[0]!;
    expect(within(panel).getByText(site.name)).toBeDefined();
    expect(
      within(panel).getByRole('heading', { name: /Permissions/ })
    ).toBeDefined();
    expect(window.location.search).toContain(`manager=${first.id}`);
  });

  it('removes after asking, then restores with login off', async () => {
    const user = setup({ manager: first.id });
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    const dialog = screen.getByRole('alertdialog');
    expect(dialog.textContent).toContain(`Remove ${fullName(first)}?`);
    await user.click(
      within(dialog).getByRole('button', { name: 'Remove manager' })
    );
    await screen.findByText(`${fullName(first)} removed.`);
    expect(screen.queryByRole('link', { name: fullName(first) })).toBeNull();

    await user.click(screen.getByRole('button', { name: /^Removed 1$/ }));
    await user.click(screen.getByRole('link', { name: fullName(first) }));
    await user.click(screen.getByRole('button', { name: 'Restore' }));
    await screen.findByText(`${fullName(first)} restored. Their login is off.`);
  });

  it('keeps the search and view in the address', async () => {
    const user = setup();
    await user.type(
      screen.getByRole('searchbox', { name: 'Search managers' }),
      'a'
    );
    await user.click(screen.getByRole('button', { name: /^Login on/ }));
    expect(window.location.search).toContain('q=a');
    expect(window.location.search).toContain('view=login-on');
  });
});

describe('ManagersView, after review', () => {
  it('moves focus to the status line after Remove', async () => {
    const user = setup({ manager: first.id });
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    await user.click(screen.getByRole('button', { name: 'Remove manager' }));
    const status = await screen.findByText(`${fullName(first)} removed.`);
    expect(document.activeElement).toBe(status);
  });

  it('announces a message set before the list appeared only after it mounts', async () => {
    function Harness() {
      const { add } = useManagers();
      const [shown, setShown] = useState(false);
      return shown ? (
        <ManagersView initial={{ view: 'all', q: '', manager: null }} />
      ) : (
        <button
          type="button"
          onClick={() => {
            add({ ...first, username: 'kimlee', firstName: 'Kim' });
            setShown(true);
          }}
        >
          Go
        </button>
      );
    }
    render(
      <ManagersProvider
        initial={structuredClone([...mockManagers])}
        sites={mockSites.map((s) => ({ id: s.id, name: s.name }))}
      >
        <Harness />
      </ManagersProvider>
    );
    await userEvent.setup().click(screen.getByRole('button', { name: 'Go' }));
    // An empty live region first, so screen readers hear the change.
    expect(screen.getByRole('status').textContent).toBe('');
    expect(
      await screen.findByText(`Kim ${first.lastName} added.`)
    ).toBeDefined();
  });
});

describe('the panel’s permissions', () => {
  it('uses the form’s names and order, the first 8 then all', async () => {
    const full = mockManagers.find((m) => m.permissions.length === 43)!;
    const user = setup({ manager: full.id });
    const list = () =>
      within(screen.getByRole('list', { name: 'Permissions' }))
        .getAllByRole('listitem')
        .map((li) => li.textContent);
    const names = PERMISSIONS.map((x) => x.label);
    expect(names).toContain('Add Site Tenant');
    expect(list()).toEqual(names.slice(0, 8));
    await user.click(
      screen.getByRole('button', { name: 'Show all 43 permissions' })
    );
    expect(list()).toEqual(names);
  });
});
