import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Tenant, Warden } from '@/lib/data/site-detail';
import { SiteEditsProvider } from '../edits';
import { SiteCount } from './site-count';
import { WardensSection } from './wardens-section';

const base = {
  phone: null,
  email: null,
  location: null,
  trainingLevel: null,
  trainedOn: null,
};
const WARDENS: Warden[] = [
  {
    ...base,
    id: 1,
    position: 'Chief Warden',
    name: 'Cass Wu',
    tenancy: null,
    level: null,
  },
  {
    ...base,
    id: 2,
    position: 'Deputy Chief Warden',
    name: 'Dee Roy',
    tenancy: null,
    level: null,
  },
  {
    ...base,
    id: 3,
    position: 'Floor Warden',
    name: 'Flo Park',
    tenancy: 'Acacia',
    level: 'Level 1',
  },
];
const tenant = (id: number, name: string, levels: string[]): Tenant => ({
  id,
  name,
  floors: levels.map((level) => ({ level, use: 'Office', location: null })),
  firstName: 'Sam',
  lastName: 'Roe',
  email: 'sam@example.com',
  phone: null,
  otherContacts: [],
  username: null,
});
const TENANTS = [
  tenant(1, 'Acacia', ['Level 1', 'Level 3']),
  tenant(2, 'Bluegum', ['Level 2']),
];

const open = () => {
  render(
    <SiteEditsProvider>
      <p data-testid="count">
        <SiteCount siteId={7} of="wardens" initial={WARDENS.length} />
      </p>
      <WardensSection siteId={7} initial={WARDENS} tenants={TENANTS} />
    </SiteEditsProvider>
  );
  return userEvent.setup();
};
const count = () => screen.getByTestId('count').textContent;
const menu = (name: string) =>
  screen.getAllByRole('button', { name: `Actions for ${name}` })[0]!;
const shown = (name: string) => screen.queryAllByText(name).length > 0;

afterEach(() => vi.restoreAllMocks());

describe('editing wardens', () => {
  it('adds a floor warden on a level their tenancy has', async () => {
    const user = open();
    await user.click(screen.getByRole('button', { name: 'Add warden' }));
    const panel = await screen.findByRole('dialog', { name: 'Add a warden' });
    const field = (label: RegExp) => within(panel).getByLabelText(label);
    expect(within(panel).queryByLabelText(/Tenancy/)).toBeNull();
    await user.selectOptions(field(/Position/), 'Floor Warden');
    await user.type(field(/Name/), 'Nia Cole');
    await user.selectOptions(field(/Tenancy/), 'Acacia');
    expect(
      within(field(/Level or unit/))
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(['Choose a level or unit', 'Level 1', 'Level 3']);
    await user.selectOptions(field(/Level or unit/), 'Level 3');
    await user.click(within(panel).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(shown('Nia Cole')).toBe(true);
    expect(screen.getByRole('status').textContent).toBe('Nia Cole added.');
    expect(count()).toBe('4');
  });

  it('picks the level itself when a tenancy has only one', async () => {
    const user = open();
    await user.click(screen.getByRole('button', { name: 'Add warden' }));
    const panel = await screen.findByRole('dialog');
    await user.selectOptions(
      within(panel).getByLabelText(/Position/),
      'Warden'
    );
    await user.selectOptions(
      within(panel).getByLabelText(/Tenancy/),
      'Bluegum'
    );
    expect(
      (within(panel).getByLabelText(/Level or unit/) as HTMLSelectElement).value
    ).toBe('Level 2');
  });

  it('points out a main role nobody has, and offers it', async () => {
    const user = open();
    expect(screen.getByText('No Communications Officer.')).toBeDefined();
    await user.click(
      screen.getByRole('button', { name: 'Add a Communications Officer' })
    );
    const panel = await screen.findByRole('dialog');
    expect(
      (within(panel).getByLabelText(/Position/) as HTMLSelectElement).value
    ).toBe('Communications Officer');
    await user.type(within(panel).getByLabelText(/Name/), 'Col Ray');
    await user.click(within(panel).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(screen.queryByText('No Communications Officer.')).toBeNull()
    );
  });

  it('edits a warden with their details filled in', async () => {
    const user = open();
    await user.click(menu('Flo Park'));
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    const panel = await screen.findByRole('dialog', { name: 'Edit Flo Park' });
    const name = within(panel).getByLabelText(/Name/) as HTMLInputElement;
    expect(name.value).toBe('Flo Park');
    await user.clear(name);
    await user.click(within(panel).getByRole('button', { name: 'Save' }));
    expect(within(panel).getByText('Enter a name.')).toBeDefined();
    expect(document.activeElement).toBe(name);
    await user.type(name, 'Flora Park');
    await user.click(within(panel).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(shown('Flora Park')).toBe(true));
    expect(count()).toBe('3');
  });

  it('asks before losing what was typed', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const user = open();
    await user.click(screen.getByRole('button', { name: 'Add warden' }));
    const panel = await screen.findByRole('dialog');
    await user.type(within(panel).getByLabelText(/Name/), 'N');
    await user.click(within(panel).getByRole('button', { name: 'Cancel' }));
    expect(confirm).toHaveBeenCalledOnce();
    expect(screen.getByRole('dialog')).toBeDefined();
    confirm.mockReturnValue(true);
    await user.click(within(panel).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('asks before removing someone, then says so', async () => {
    const user = open();
    await user.click(menu('Cass Wu'));
    await user.click(await screen.findByRole('menuitem', { name: 'Remove' }));
    const ask = await screen.findByRole('alertdialog', {
      name: 'Remove Cass Wu?',
    });
    await user.click(
      within(ask).getByRole('button', { name: 'Remove warden' })
    );
    await waitFor(() => expect(shown('Cass Wu')).toBe(false));
    expect(screen.getByText('No Chief Warden.')).toBeDefined();
    const status = screen.getByRole('status');
    expect(status.textContent).toBe('Cass Wu removed.');
    await waitFor(() => expect(document.activeElement).toBe(status));
    expect(count()).toBe('2');
  });
});
