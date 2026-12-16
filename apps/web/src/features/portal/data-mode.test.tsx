import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { downloadName, withTestNote } from '@/lib/csv';
import { DocumentsView } from '@/features/documents/components/documents-view';
import { DocumentsProvider } from '@/features/documents/store';
import {
  DataBanner,
  DataModeProvider,
  ReadOnlyButton,
  SampleMark,
} from './data-mode';

vi.mock('next/navigation', () => ({
  usePathname: () => '/documents',
  useSearchParams: () => null,
}));
afterEach(() => vi.unstubAllEnvs());

describe('on invented data', () => {
  it('shows nothing extra', () => {
    render(
      <DataModeProvider uat={false}>
        <DataBanner />
        <SampleMark />
        <ReadOnlyButton>Add contact</ReadOnlyButton>
      </DataModeProvider>
    );
    expect(document.body.textContent).toBe('');
  });
});

describe('on Simpro UAT', () => {
  it('says the source, the date and that it is read only', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_TEST_DATE', '2024-11-30');
    render(
      <DataModeProvider uat>
        <DataBanner />
      </DataModeProvider>
    );
    expect(screen.getByRole('note').textContent).toBe(
      'Test data from Simpro UAT, as at 30 Nov 2024. Read only. Parts marked Sample are made up, and so are the diagram and manual checks in each score.'
    );
  });

  it('disables a change to Simpro and says why', () => {
    render(
      <DataModeProvider uat>
        <ReadOnlyButton>Add contact</ReadOnlyButton>
      </DataModeProvider>
    );
    const button = screen.getByRole('button', { name: 'Add contact' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    const why = document.getElementById(
      button.getAttribute('aria-describedby')!
    );
    expect(why!.textContent).toBe('Read only: this comes from Simpro');
  });

  it('takes no company document, chosen or dropped', () => {
    render(
      <DataModeProvider uat>
        <DocumentsProvider initial={[]}>
          <DocumentsView initialQuery="" />
        </DocumentsProvider>
      </DataModeProvider>
    );
    expect(screen.queryByLabelText('Choose documents to upload')).toBeNull();
    fireEvent.drop(window, {
      dataTransfer: { files: [new File(['x'], 'a.pdf')], types: ['Files'] },
    });
    expect(screen.queryByText(/a\.pdf/)).toBeNull();
    expect(screen.getByText('Not available yet')).toBeDefined();
    expect(
      screen
        .getByRole('button', { name: 'Upload documents' })
        .getAttribute('aria-disabled')
    ).toBe('true');
  });
});

describe('a downloaded file', () => {
  it('says it is test data, in its name and its first line', () => {
    expect(downloadName('sites.csv', true)).toBe('test-data-sites.csv');
    expect(withTestNote('ID\r\n1\r\n', true)).toMatch(
      /^"?Test data from Simpro UAT[^\r]*made up[^\r]*\r\nID\r\n1/
    );
  });

  it('is unchanged on invented data', () => {
    expect(downloadName('sites.csv', false)).toBe('sites.csv');
    expect(withTestNote('ID', false)).toBe('ID');
  });
});
