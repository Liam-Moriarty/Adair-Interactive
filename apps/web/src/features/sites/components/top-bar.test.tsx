import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TopBar } from './top-bar';

const path = vi.hoisted(() => ({ current: '/sites' }));
vi.mock('next/navigation', () => ({ usePathname: () => path.current }));

const current = (name: string) =>
  screen.getByRole('link', { name }).getAttribute('aria-current');

describe('TopBar', () => {
  it('links to Managers and marks it current on the managers list', () => {
    path.current = '/managers';
    render(<TopBar />);
    expect(
      screen.getByRole('link', { name: 'Managers' }).getAttribute('href')
    ).toBe('/managers');
    expect(current('Managers')).toBe('page');
    expect(current('Sites')).toBeNull();
  });

  it('marks neither current inside a manager form', () => {
    path.current = '/managers/new';
    render(<TopBar />);
    expect(current('Managers')).toBeNull();
  });

  it('marks Sites current on the sites list', () => {
    path.current = '/sites';
    render(<TopBar />);
    expect(current('Sites')).toBe('page');
    expect(current('Managers')).toBeNull();
  });

  it('links to Documents and marks it current there', () => {
    path.current = '/documents';
    render(<TopBar />);
    expect(current('Documents')).toBe('page');
    expect(current('Managers')).toBeNull();
  });
});
