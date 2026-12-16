import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SAMPLE_ACCOUNT } from '@/lib/data/account';
import { ManagersProvider } from '@/features/managers/store';
import { AccountProvider } from '../store';
import { AccountView } from './account-view';

vi.mock('next/navigation', () => ({ usePathname: () => '/my-account' }));

const open = () => {
  render(
    <ManagersProvider initial={[]} sites={[]}>
      <AccountProvider initial={SAMPLE_ACCOUNT}>
        <AccountView />
      </AccountProvider>
    </ManagersProvider>
  );
  return userEvent.setup();
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });

describe('My account', () => {
  it('shows the details, with the email and customer ID locked', async () => {
    const user = open();
    const details = screen.getByRole('region', { name: 'Your details' });
    expect(details.textContent).toContain(SAMPLE_ACCOUNT.email);
    expect(details.textContent).toContain(SAMPLE_ACCOUNT.customerId);
    await user.click(button('Edit details'));
    expect(screen.getAllByRole('textbox')).toHaveLength(4);
    expect(screen.queryByRole('textbox', { name: /email/i })).toBeNull();
    expect(details.textContent).toContain(SAMPLE_ACCOUNT.email);
  });

  it('puts the customer ID first, also while editing', async () => {
    const user = open();
    const details = screen.getByRole('region', { name: 'Your details' });
    expect(within(details).getAllByRole('term')[0]!.textContent).toBe(
      'Customer ID'
    );
    await user.click(button('Edit details'));
    const id = within(details).getByText('Customer ID');
    expect(
      id.compareDocumentPosition(screen.getByLabelText(/First name/)) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('saves a new name everywhere and returns to the button', async () => {
    const user = open();
    await user.click(button('Edit details'));
    const first = screen.getByLabelText(/First name/);
    expect(document.activeElement).toBe(first);
    await user.clear(first);
    await user.type(first, 'Sam');
    await user.click(button('Save'));
    expect(screen.getByRole('status').textContent).toBe('Details saved.');
    expect(button(/Sam Hale/)).toBeDefined();
    expect(document.activeElement).toBe(button('Edit details'));
  });

  it('keeps the old details on Cancel', async () => {
    const user = open();
    await user.click(button('Edit details'));
    await user.type(screen.getByLabelText(/Last name/), 'xyz');
    await user.click(button('Cancel'));
    expect(screen.queryByText(/Halexyz/)).toBeNull();
  });

  it('puts the cursor in the first field that needs fixing', async () => {
    const user = open();
    await user.click(button('Edit details'));
    const last = screen.getByLabelText(/Last name/);
    await user.clear(last);
    await user.click(button('Save'));
    expect(screen.getByText('Enter your last name.')).toBeDefined();
    expect(document.activeElement).toBe(last);
  });

  it('checks a new password, then forgets it', async () => {
    const user = open();
    await user.click(button('Change password'));
    await user.type(screen.getByLabelText('Current password *'), 'old');
    await user.type(screen.getByLabelText('New password *'), 'Abcdefghijk1');
    const rules = screen.getByRole('list', { name: 'Password rules' });
    expect(within(rules).getAllByText('Met:')).toHaveLength(4);
    await user.type(
      screen.getByLabelText('New password again *'),
      'Abcdefghijk1'
    );
    await user.click(button('Save password'));
    expect(screen.getByRole('status').textContent).toBe('Password changed.');
    await user.click(button('Change password'));
    expect(
      (screen.getByLabelText('New password *') as HTMLInputElement).value
    ).toBe('');
  });

  it('can show the passwords being typed', async () => {
    const user = open();
    await user.click(button('Change password'));
    const next = screen.getByLabelText('New password *');
    expect(next.getAttribute('type')).toBe('password');
    await user.click(screen.getByRole('checkbox', { name: 'Show passwords' }));
    expect(next.getAttribute('type')).toBe('text');
  });

  it('adds a photo, shows it in the top bar too, and removes it', async () => {
    const user = open();
    await user.upload(
      screen.getByLabelText('Choose a photo'),
      new File(['x'], 'me.png', { type: 'image/png' })
    );
    await waitFor(() =>
      expect(document.querySelectorAll('img[src^="data:"]')).toHaveLength(2)
    );
    await user.click(button('Remove photo'));
    expect(document.querySelectorAll('img[src^="data:"]')).toHaveLength(0);
    expect(document.activeElement).toBe(button('Add photo'));
  });

  it('says why a file is not used', async () => {
    open();
    await userEvent
      .setup({ applyAccept: false })
      .upload(
        screen.getByLabelText('Choose a photo'),
        new File(['x'], 'me.pdf', { type: 'application/pdf' })
      );
    expect(screen.getByRole('alert').textContent).toBe(
      'Choose a JPG, PNG or WebP photo.'
    );
  });
});
