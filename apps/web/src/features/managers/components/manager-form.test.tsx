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

const permissions = () => screen.getByRole('group', { name: /^Permissions/ });
const tick = (label: string) =>
  within(permissions()).getByRole('checkbox', { name: label });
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
    expect(isTicked(tick('View Site Compliance Snapshot'))).toBe(true);
    expect(isTicked(tick('View Manager List'))).toBe(false);
    expect(isTicked(tick('Add Site Tenant'))).toBe(false);
  });

  it('ticks View when an editing tick is added', async () => {
    const user = setup();
    await user.click(tick('Add Site Tenant'));
    expect(isTicked(tick('View Site Tenants'))).toBe(true);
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

// The current portal's list, which the owners already know (owner, 16 Dec).
const OLD_PORTAL_LIST = [
  'View Manager List',
  'View Site Compliance Snapshot',
  'View Site Annual Compliance Report',
  'Download Site Annual Compliance Report',
  'View Site Training',
  'View Site Training Attachment List',
  'View Site Training Attachment',
  'Download Site Training Attachment',
  'View Site Diagram And Manual',
  'Add Site Diagram And Manual',
  'Update Site Diagram And Manual',
  'View Site Facility',
  'Update Site Facility Information',
  'View Site Tenants',
  'Add Site Tenant',
  'Update Site Tenant',
  'Delete Site Tenant',
  'View Site Wardens',
  'Add Site Warden',
  'Update Site Warden',
  'Delete Site Warden',
  'View Site Equipment',
  'Update Site Equipment',
  'View Site Recent Contact',
  'Add Site Recent Contact',
  'Update Site Recent Contact',
  'Delete Site Recent Contact',
  'View Site Document List',
  'View Site Document',
  'Upload Site Document',
  'Download Site Document',
  'Delete Site Document',
  'View Customer Document List',
  'View Customer Document',
  'Upload Customer Document',
  'Download Customer Document',
  'Delete Customer Document',
  'View Knowledgebase List',
  'View Report List',
  'View Report',
  'Generate Report',
  'Download Report',
  'Delete Report',
];

describe('permissions, as on the current portal', () => {
  it('lists the same names in the same order', () => {
    setup();
    const names = within(permissions())
      .getAllByRole('checkbox')
      .map((box) => {
        const label = box.getAttribute('aria-labelledby')!;
        return document.getElementById(label)!.textContent;
      });
    expect(names).toEqual(OLD_PORTAL_LIST);
  });

  it('ends with the Allow Login Access switch', () => {
    setup();
    expect(
      screen.getByRole('switch', { name: 'Allow Login Access' })
    ).toBeDefined();
  });
});
