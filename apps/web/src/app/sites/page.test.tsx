import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import SitesPage from './page';

describe('SitesPage', () => {
  it('names the page', () => {
    render(<SitesPage />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Sites');
  });
});
