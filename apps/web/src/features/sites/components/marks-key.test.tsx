import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MarksKey } from './marks-key';

const button = () =>
  screen.getByRole('button', { name: 'What the marks mean' });

describe('MarksKey', () => {
  it('shows the key only while it is pointed at', async () => {
    const user = userEvent.setup();
    render(<MarksKey />);
    expect(screen.queryByText('Missing or out of date')).toBeNull();
    await user.hover(button());
    expect(await screen.findByText('Missing or out of date')).toBeDefined();
    expect(screen.getByText('Met')).toBeDefined();
    expect(screen.getByText('No data')).toBeDefined();
    await user.unhover(button());
    await waitFor(() => expect(screen.queryByText('Met')).toBeNull());
  });

  it('opens by keyboard and closes with Escape', async () => {
    const user = userEvent.setup();
    render(<MarksKey />);
    await user.tab();
    expect(document.activeElement).toBe(button());
    await user.keyboard('{Enter}');
    expect(await screen.findByText('Met')).toBeDefined();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('Met')).toBeNull());
  });
});
