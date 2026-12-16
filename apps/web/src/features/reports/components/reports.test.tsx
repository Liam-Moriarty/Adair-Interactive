import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as csv from '@/lib/csv';
import { mockManagers } from '@/lib/data/mock-managers';
import { mockSites } from '@/lib/data/mock-sites';
import type { Report } from '@/lib/data/reports';
import { ManagersProvider } from '@/features/managers/store';
import { ReportsProvider, useReports } from '../store';
import { ReportForm } from './report-form';
import { ReportView } from './report-view';
import { ReportsView } from './reports-view';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/reports',
  useSearchParams: () => null,
  useRouter: () => ({ push }),
}));

beforeEach(() => push.mockReset());
afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

const site = mockSites[0]!;
const REPORTS: Report[] = [
  {
    id: 1,
    title: 'Old wardens',
    types: ['wardens'],
    siteIds: [site.id],
    createdOn: '2025-02-03',
  },
  {
    id: 2,
    title: 'Board pack',
    types: ['compliance', 'tenants'],
    siteIds: mockSites.slice(0, 3).map((s) => s.id),
    createdOn: '2026-02-03',
  },
];

let store: ReturnType<typeof useReports>;
function Peek() {
  const current = useReports();
  useEffect(() => {
    store = current;
  });
  return null;
}

function setup(page: React.ReactNode, reports = REPORTS) {
  render(
    <ManagersProvider
      initial={structuredClone([...mockManagers])}
      sites={mockSites.map((s) => ({ id: s.id, name: s.name }))}
    >
      <ReportsProvider initial={reports}>
        {page}
        <Peek />
      </ReportsProvider>
    </ManagersProvider>
  );
  return userEvent.setup();
}

describe('the reports list', () => {
  const rows = () =>
    within(screen.getByRole('list', { name: 'Reports' })).getAllByRole(
      'listitem'
    );

  it('shows what is in each report, newest first, without site names', () => {
    setup(<ReportsView initialQuery="" />);
    expect(rows()[0]!.textContent).toContain('Board pack');
    expect(rows()[0]!.textContent).toContain('Tenant List, Compliance Report');
    expect(rows()[0]!.textContent).toContain('3 sites');
    expect(rows()[0]!.textContent).toContain('03 Feb 2026');
    expect(rows()[0]!.textContent).not.toContain(site.name);
    expect(
      screen.getByRole('link', { name: 'Board pack' }).getAttribute('href')
    ).toBe('/reports/2');
  });

  it('searches by title and keeps the search in the address', async () => {
    const user = setup(<ReportsView initialQuery="" />);
    await user.type(
      screen.getByRole('searchbox', { name: 'Search reports' }),
      'warden'
    );
    expect(rows()).toHaveLength(1);
    expect(window.location.search).toBe('?q=warden');
  });

  it('invites the first report when there are none', () => {
    setup(<ReportsView initialQuery="" />, []);
    expect(screen.getByText('No reports yet')).toBeDefined();
  });
});

describe('the report form', () => {
  const title = () =>
    screen.getByRole('textbox', { name: /Title/ }) as HTMLInputElement;

  it('lists what is missing and moves to the list', async () => {
    const user = setup(<ReportForm />);
    await user.click(screen.getByRole('button', { name: 'Generate report' }));
    const list = screen.getByText('Fix these first').parentElement!;
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(document.activeElement).toBe(list);
    expect(push).not.toHaveBeenCalled();
  });

  it('asks for the title first, and lists its error first', async () => {
    const user = setup(<ReportForm />);
    await user.click(screen.getByRole('button', { name: 'Generate report' }));
    const list = screen.getByText('Fix these first').parentElement!;
    expect(
      within(list)
        .getAllByRole('link')
        .map((a) => a.textContent!.split(':')[0])
    ).toEqual(['Title', 'What to include', 'Sites']);
    const types = screen.getByRole('group', { name: /What to include/ });
    expect(
      title().compareDocumentPosition(types) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('fills in the title until it is changed by hand', async () => {
    const user = setup(<ReportForm />);
    await user.click(screen.getByRole('checkbox', { name: 'Warden List' }));
    expect(title().value).toMatch(/^Warden List, /);
    await user.clear(title());
    await user.type(title(), 'Mine');
    await user.click(screen.getByRole('checkbox', { name: 'Tenant List' }));
    expect(title().value).toBe('Mine');
  });

  it('makes the report and opens it', async () => {
    const user = setup(<ReportForm />);
    await user.click(screen.getByRole('checkbox', { name: 'Warden List' }));
    await user.type(
      screen.getByRole('searchbox', { name: 'Find a site' }),
      String(site.id)
    );
    await user.click(screen.getByRole('button', { name: 'Select all shown' }));
    await user.click(screen.getByRole('button', { name: 'Generate report' }));
    expect(push).toHaveBeenCalledWith('/reports/3');
    expect(store.reports.at(-1)).toMatchObject({
      id: 3,
      types: ['wardens'],
      siteIds: [site.id],
    });
  });
});

describe('a report', () => {
  it('shows a section for each type, with every site', async () => {
    setup(<ReportView id={2} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Board pack' })
    ).toBeDefined();
    expect(
      await screen.findByRole('heading', { name: 'Tenant List' })
    ).toBeDefined();
    const compliance = screen.getByRole('table', { name: 'Compliance Report' });
    for (const s of mockSites.slice(0, 3))
      expect(within(compliance).getByText(s.name)).toBeDefined();
  });

  it('asks before deleting, then returns to the list', async () => {
    const user = setup(<ReportView id={2} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(store.reports).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Delete report' }));
    expect(store.reports.map((r) => r.id)).toEqual([1]);
    expect(store.notice?.text).toBe('Board pack deleted.');
    expect(push).toHaveBeenCalledWith('/reports');
  });

  it('says so when there is no such report', () => {
    setup(<ReportView id={99} />);
    expect(
      screen.getByRole('heading', { name: 'Report not found' })
    ).toBeDefined();
  });
});

describe('the actions menu on a row', () => {
  const open = async (user: ReturnType<typeof setup>, title: string) => {
    await user.click(
      screen.getByRole('button', { name: new RegExp(`^Actions for ${title}`) })
    );
    return screen.findByRole('menu');
  };
  const choose = async (
    user: ReturnType<typeof setup>,
    title: string,
    action: string
  ) =>
    user.click(
      within(await open(user, title)).getByRole('menuitem', { name: action })
    );

  it('prints by opening the report ready to print', async () => {
    const user = setup(<ReportsView initialQuery="" />);
    await choose(user, 'Board pack', 'Print or save as PDF');
    expect(push).toHaveBeenCalledWith('/reports/2?print=1');
  });

  it('downloads the same file as the report page', async () => {
    const user = setup(<ReportsView initialQuery="" />);
    const download = vi.spyOn(csv, 'downloadCsv').mockReturnValue();
    await choose(user, 'Old wardens', 'Download CSV');
    await vi.waitFor(() => expect(download).toHaveBeenCalledOnce());
    const [text, name] = download.mock.calls[0]!;
    expect(name).toBe('old-wardens.csv');
    expect(text).toContain('Report,Site,Position,Name');
    expect(text).toContain('Warden List,');
  });

  it('asks before deleting, then says so and takes focus to the message', async () => {
    const user = setup(<ReportsView initialQuery="" />);
    await choose(user, 'Board pack', 'Delete');
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog.textContent).toContain(
      'Delete “Board pack” from 03 Feb 2026?'
    );
    expect(store.reports).toHaveLength(2);
    await user.click(
      within(dialog).getByRole('button', { name: 'Delete report' })
    );
    expect(store.reports.map((r) => r.id)).toEqual([1]);
    const status = await screen.findByText('Board pack deleted.');
    await vi.waitFor(() => expect(document.activeElement).toBe(status));
  });

  it('keeps the report when the question is cancelled', async () => {
    const user = setup(<ReportsView initialQuery="" />);
    await choose(user, 'Board pack', 'Delete');
    await user.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(store.reports).toHaveLength(2);
    await vi.waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toMatch(
        /^Actions for Board pack/
      )
    );
  });
});

describe('a report opened to print', () => {
  it('prints once, when its contents are ready', async () => {
    window.history.replaceState(null, '', '/reports/2?print=1');
    const print = vi.fn();
    vi.stubGlobal('print', print);
    setup(<ReportView id={2} printOnOpen />);
    expect(print).not.toHaveBeenCalled();
    await screen.findByRole('heading', { name: 'Tenant List' });
    await vi.waitFor(() => expect(print).toHaveBeenCalledOnce());
    // A reload must not print again.
    expect(window.location.search).toBe('');
    vi.unstubAllGlobals();
  });
});
