import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockSites } from '@/lib/data/mock-sites';
import { ReportForm } from '@/features/reports/components/report-form';
import { ReportsProvider } from '@/features/reports/store';
import { ManagersProvider } from '../store';
import { ManagerForm } from './manager-form';

const drawn = vi.hoisted(() => ({ ticks: 0 }));
vi.mock('./tick', () => ({
  Tick: () => {
    drawn.ticks += 1;
    return null;
  },
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
}));

// Each letter used to redraw every site and permission: slow to type on a
// slow computer, and slow enough to time out the tests on GitHub.
it.each([
  ['the manager form', <ManagerForm key="m" />, /First name/, 0],
  // The six report types are part of the form itself.
  ['the report form', <ReportForm key="r" />, /Title/, 6],
])('typing in %s does not redraw the site list', async (_, form, box, own) => {
  render(
    <ManagersProvider
      initial={[]}
      sites={mockSites.map((s) => ({ id: s.id, name: s.name }))}
    >
      <ReportsProvider initial={[]}>{form}</ReportsProvider>
    </ManagersProvider>
  );
  expect(drawn.ticks).toBeGreaterThan(mockSites.length);
  const input = screen.getByRole('textbox', { name: box });
  drawn.ticks = 0;
  await userEvent.type(input, 'K');
  expect(drawn.ticks).toBeLessThanOrEqual(own);
});
