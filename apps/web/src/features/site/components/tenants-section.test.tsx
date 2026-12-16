import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Tenant, Warden } from '@/lib/data/site-detail';
import { ManagersProvider } from '@/features/managers/store';
import { SiteEditsProvider } from '../edits';
import { SiteCount } from './site-count';
import { TenantsSection } from './tenants-section';
import { WardensSection } from './wardens-section';

const TENANTS: Tenant[] = [
  {
    id: 1,
    name: 'Acacia',
    floors: [{ level: 'Level 1', use: 'Office', location: null }],
    firstName: 'Sam',
    lastName: 'Roe',
    email: 'sam@acacia.example',
    phone: null,
    otherContacts: [],
    username: null,
  },
];
const WARDENS: Warden[] = [
  {
    id: 1,
    position: 'Floor Warden',
    name: 'Flo Park',
    tenancy: 'Acacia',
    level: 'Level 1',
    phone: null,
    email: null,
    location: null,
    trainingLevel: null,
    trainedOn: null,
  },
];

const open = () => {
  render(
    <ManagersProvider initial={[]} sites={[]}>
      <SiteEditsProvider>
        <p data-testid="counts">
          <SiteCount siteId={7} of="tenants" initial={1} />,
          <SiteCount siteId={7} of="tenantedLevels" initial={1} />,
          <SiteCount siteId={7} of="wardens" initial={1} />
        </p>
        <WardensSection siteId={7} initial={WARDENS} tenants={TENANTS} />
        <TenantsSection
          siteId={7}
          initial={TENANTS}
          wardens={WARDENS}
          levels={['Level 1', 'Level 2', 'Level 3']}
        />
      </SiteEditsProvider>
    </ManagersProvider>
  );
  return userEvent.setup();
};
const counts = () => screen.getByTestId('counts').textContent;
const tenants = () => screen.getByRole('region', { name: 'Tenants' });
const wardens = () => screen.getByRole('region', { name: 'Wardens' });
const pick = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  action: string
) => {
  await user.click(
    within(tenants()).getAllByRole('button', {
      name: `Actions for ${name}`,
    })[0]!
  );
  await user.click(await screen.findByRole('menuitem', { name: action }));
};

describe('editing tenants', () => {
  it('adds one on two levels, with a login', async () => {
    const user = open();
    await user.click(screen.getByRole('button', { name: 'Add tenant' }));
    const panel = await screen.findByRole('dialog', { name: 'Add a tenant' });
    const field = (label: string | RegExp) =>
      within(panel).getByLabelText(label);
    await user.type(field(/Business name/), 'Bluegum');
    await user.selectOptions(field(/Level or unit/), 'Level 2');
    await user.selectOptions(field(/Used as/), 'Retail');
    await user.click(
      within(panel).getByRole('button', { name: 'Add another level' })
    );
    const second = within(panel).getByRole('group', { name: 'Level 2 of 2' });
    expect(second.contains(document.activeElement)).toBe(true);
    await user.selectOptions(
      within(second).getByLabelText(/Level or unit/),
      'Level 3'
    );
    await user.selectOptions(within(second).getByLabelText(/Used as/), 'Other');
    await user.type(field(/First name/), 'Kim');
    await user.type(field(/Last name/), 'Lo');
    await user.type(field('Email *'), 'kim@bluegum.example');
    expect(within(panel).queryByLabelText(/Username/)).toBeNull();
    await user.click(
      within(panel).getByRole('switch', { name: 'Can sign in' })
    );
    await user.type(field(/Username/), 'bluegum');
    await user.type(field(/Password/), 'long-enough-1');
    await user.click(within(panel).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(within(tenants()).getByRole('status').textContent).toBe(
      'Bluegum added.'
    );
    expect(tenants().textContent).toContain('Level 2, Level 3');
    expect(within(tenants()).getAllByText('Login on').length).toBeGreaterThan(
      0
    );
    expect(counts()).toBe('2,3,1');

    // A warden can now be placed with them.
    await user.click(screen.getByRole('button', { name: 'Add warden' }));
    const form = await screen.findByRole('dialog', { name: 'Add a warden' });
    await user.selectOptions(within(form).getByLabelText(/Position/), 'Warden');
    await user.selectOptions(within(form).getByLabelText(/Tenancy/), 'Bluegum');
  }, 30_000);

  it('takes up to three other contacts', async () => {
    const user = open();
    await user.click(screen.getByRole('button', { name: 'Add tenant' }));
    const panel = await screen.findByRole('dialog');
    for (let i = 0; i < 3; i++)
      await user.click(
        within(panel).getByRole('button', { name: 'Add a contact' })
      );
    expect(
      within(panel).queryByRole('button', { name: 'Add a contact' })
    ).toBeNull();
    await user.click(
      within(panel).getByRole('button', { name: 'Remove contact 2' })
    );
    expect(
      within(panel).getByRole('button', { name: 'Add a contact' })
    ).toBeDefined();
  });

  it('moves its wardens to the new name', async () => {
    const user = open();
    await pick(user, 'Acacia', 'Edit');
    const panel = await screen.findByRole('dialog', { name: 'Edit Acacia' });
    const name = within(panel).getByLabelText(/Business name/);
    await user.clear(name);
    await user.type(name, 'Apex');
    await user.click(within(panel).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(
        within(wardens()).getByRole('heading', { name: 'Apex' })
      ).toBeDefined()
    );
    expect(wardens().textContent).toContain('Flo Park');
  });

  it('will not take a level from under a warden', async () => {
    const user = open();
    await pick(user, 'Acacia', 'Edit');
    const panel = await screen.findByRole('dialog');
    await user.selectOptions(
      within(panel).getByLabelText(/Level or unit/),
      'Level 2'
    );
    await user.click(within(panel).getByRole('button', { name: 'Save' }));
    const problem = within(panel).getByText(
      '1 warden is on Level 1. Move or remove them first.'
    );
    expect(document.activeElement).toBe(problem);
  });

  it('says how many wardens go with it, then removes them', async () => {
    const user = open();
    await pick(user, 'Acacia', 'Remove');
    const ask = await screen.findByRole('alertdialog', {
      name: 'Remove Acacia?',
    });
    expect(ask.textContent).toContain('Its 1 warden will be removed too.');
    await user.click(
      within(ask).getByRole('button', { name: 'Remove tenant' })
    );
    await waitFor(() => expect(counts()).toBe('0,0,0'));
    expect(within(tenants()).getByText('No tenants recorded.')).toBeDefined();
    expect(wardens().textContent).not.toContain('Flo Park');
  });
});
