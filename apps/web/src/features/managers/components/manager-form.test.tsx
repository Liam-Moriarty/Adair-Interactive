import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockManagers } from '@/lib/data/mock-managers';
import { mockSites } from '@/lib/data/mock-sites';
import { filterManagers } from '../logic';
import { ManagersProvider, useManagers } from '../store';
import { useState } from 'react';
import { ManagerForm } from './manager-form';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/managers/new',
  useRouter: () => ({ push }),
}));

afterEach(() => {
  push.mockReset();
  vi.restoreAllMocks();
});

const first = filterManagers(mockManagers, 'all', '')[0]!;

function setup(editId?: number) {
  render(
    <ManagersProvider
      initial={structuredClone([...mockManagers])}
      sites={mockSites.map((s) => ({ id: s.id, name: s.name }))}
    >
      <ManagerForm editId={editId} />
    </ManagersProvider>
  );
  return userEvent.setup();
}

const area = (name: string) => screen.getByRole('group', { name });
const tick = (areaName: string, label: string) =>
  within(area(areaName)).getByRole('checkbox', { name: label });
const isTicked = (el: HTMLElement) =>
  el.getAttribute('aria-checked') === 'true';

describe('ManagerForm', () => {
  it('lists every missing field at the top and ties each error to its field', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    const summary = screen.getByText('Fix these before saving').parentElement!;
    expect(document.activeElement).toBe(summary);
    expect(within(summary).getAllByRole('listitem')).toHaveLength(7);
    const firstName = screen.getByRole('textbox', { name: /First name/ });
    const errorId = firstName.getAttribute('aria-describedby')!;
    expect(document.getElementById(errorId)!.textContent).toBe(
      'Enter a first name.'
    );
    expect(firstName.getAttribute('aria-invalid')).toBe('true');
  });

  it('sets ticks from a preset without View Manager List', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'View only' }));
    expect(isTicked(tick('Compliance', 'View snapshot'))).toBe(true);
    expect(isTicked(tick('Managers', 'View list'))).toBe(false);
    expect(isTicked(tick('Tenants', 'Add'))).toBe(false);
  });

  it('ticks View when an editing tick is added', async () => {
    const user = setup();
    await user.click(tick('Tenants', 'Add'));
    expect(isTicked(tick('Tenants', 'View'))).toBe(true);
  });

  it('narrows the sites and selects only the ones shown', async () => {
    const user = setup();
    const target = mockSites[0]!;
    await user.type(
      screen.getByRole('searchbox', { name: 'Find a site' }),
      target.name
    );
    await user.click(screen.getByRole('button', { name: 'Select all shown' }));
    const chosen = mockSites.filter((s) =>
      s.name.toLowerCase().includes(target.name.toLowerCase())
    ).length;
    expect(
      screen.getByText(`${chosen} ${chosen === 1 ? 'site' : 'sites'} chosen`)
    ).toBeDefined();
  });

  it('adds a valid manager and returns to the list with them chosen', async () => {
    const user = setup();
    await user.type(screen.getByRole('textbox', { name: /First name/ }), 'Kim');
    await user.type(screen.getByRole('textbox', { name: /Last name/ }), 'Lee');
    await user.type(
      screen.getByRole('textbox', { name: /Email/ }),
      'kim.lee@example.com'
    );
    await user.type(
      screen.getByRole('textbox', { name: /Username/ }),
      'kimlee'
    );
    await user.type(screen.getByLabelText(/^Password/), 'a-long-password');
    await user.click(
      within(
        screen.getByRole('group', { name: /Sites to manage/ })
      ).getAllByRole('checkbox')[0]!
    );
    await user.click(screen.getByRole('button', { name: 'View only' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(push).toHaveBeenCalledWith(
      expect.stringMatching(/^\/managers\?manager=\d+$/)
    );
  });

  it('lets an edit keep its username and leave the password empty', async () => {
    const user = setup(first.id);
    expect(
      screen.getByRole('heading', {
        name: `Edit ${first.firstName} ${first.lastName}`,
      })
    ).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(push).toHaveBeenCalledWith(`/managers?manager=${first.id}`);
  });

  it('says Manager not found for an unknown id', () => {
    setup(999);
    expect(
      screen.getByRole('heading', { name: 'Manager not found' })
    ).toBeDefined();
  });

  it('asks before leaving with unsaved changes', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const user = setup();
    await user.type(screen.getByRole('textbox', { name: /First name/ }), 'K');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(confirm).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});

describe('ManagerForm, after review', () => {
  it('clears the last message when the form opens', async () => {
    let notice: unknown = 'unset';
    function Peek() {
      notice = useManagers().notice;
      return null;
    }
    function Harness() {
      const { remove } = useManagers();
      const [form, setForm] = useState(false);
      return form ? (
        <ManagerForm />
      ) : (
        <button
          type="button"
          onClick={() => {
            remove(first.id);
            setForm(true);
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
        <Peek />
      </ManagersProvider>
    );
    await userEvent.setup().click(screen.getByRole('button', { name: 'Go' }));
    expect(notice).toBeNull();
  });

  it('calls the edit password field "Set a new password"', () => {
    setup(first.id);
    expect(screen.getByLabelText(/^Set a new password/)).toBeDefined();
  });
});
