import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StateBadge, StatusMark } from './marks';

describe('StatusMark', () => {
  it('tells assistive tech what the mark means', () => {
    render(<StatusMark status="missing" label="Training: missing" />);
    expect(screen.getByRole('img', { name: 'Training: missing' })).toBeTruthy();
  });

  it('draws a different shape for each status', () => {
    const { container } = render(
      <>
        <StatusMark status="met" label="a" />
        <StatusMark status="missing" label="b" />
        <StatusMark status={null} label="c" />
      </>
    );
    const kinds = [...container.querySelectorAll('svg')].map((s) =>
      s.getAttribute('data-status')
    );
    expect(kinds).toEqual(['met', 'missing', 'no-data']);
  });
});

describe('StateBadge', () => {
  it('names each state in words', () => {
    render(
      <>
        <StateBadge state="complete" />
        <StateBadge state="incomplete" />
        <StateBadge state="no-data" />
      </>
    );
    for (const word of ['Complete', 'Incomplete', 'No data']) {
      expect(screen.getByText(word)).toBeTruthy();
    }
  });
});
