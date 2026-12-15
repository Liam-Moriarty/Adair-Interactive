import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { CompanyDocument } from '@/lib/data/company-documents';
import { DocumentsProvider } from '../store';
import { DocumentsView } from './documents-view';

afterEach(() => window.history.replaceState(null, '', '/'));

const DOCS: CompanyDocument[] = [
  { id: 1, name: 'Contract.docx', addedOn: '2024-03-02', sizeKb: 300 },
  { id: 2, name: 'Safety plan.pdf', addedOn: '2025-03-02', sizeKb: 2048 },
];

function setup(documents = DOCS, q = '') {
  render(
    <DocumentsProvider initial={documents}>
      <DocumentsView initialQuery={q} />
    </DocumentsProvider>
  );
  // The picker's own filter is off, as when someone picks "All files".
  return userEvent.setup({ applyAccept: false });
}

const rows = () =>
  within(screen.getByRole('list', { name: 'Documents' })).getAllByRole(
    'listitem'
  );
const picker = () => screen.getByLabelText('Choose documents to upload');
const file = (name: string) => new File(['x'], name);

describe('DocumentsView', () => {
  it('lists files newest first with type, date and size', () => {
    setup();
    expect(rows()[0]!.textContent).toContain('Safety plan.pdf');
    expect(rows()[0]!.textContent).toContain(
      'PDF · added 02 Mar 2025 · 2.0 MB'
    );
    expect(rows()[1]!.textContent).toContain('Word');
  });

  it('searches by name and keeps the search in the address', async () => {
    const user = setup();
    await user.type(
      screen.getByRole('searchbox', { name: 'Search documents' }),
      'contract'
    );
    expect(rows()).toHaveLength(1);
    expect(window.location.search).toBe('?q=contract');
  });

  it('offers to clear a search that finds nothing', async () => {
    const user = setup(DOCS, 'zzz');
    expect(screen.getByText('No documents match')).toBeDefined();
    const clear = screen.getAllByRole('button', { name: 'Clear search' });
    await user.click(clear[clear.length - 1]!);
    expect(rows()).toHaveLength(2);
  });

  it('adds good files on top, explains the rest and clears the search', async () => {
    const user = setup(DOCS, 'contract');
    await user.upload(picker(), [
      file('a.pdf'),
      file('notes.txt'),
      file('b.png'),
    ]);
    expect(screen.getByRole('status').textContent).toBe('2 documents added.');
    expect(screen.getByRole('alert').textContent).toContain(
      'notes.txt: use a PDF, Word, Excel, JPG or PNG file.'
    );
    expect(rows()).toHaveLength(4);
    expect(rows()[0]!.textContent).toMatch(/b\.png|a\.pdf/);
  });

  it('keeps the search and the list when no file could be added', async () => {
    const user = setup(DOCS, 'contract');
    await user.upload(picker(), file('notes.txt'));
    expect(screen.getByRole('status').textContent).toBe('');
    expect(rows()).toHaveLength(1);
  });

  it('drops the last upload’s problems on the next upload', async () => {
    const user = setup();
    await user.upload(picker(), file('notes.txt'));
    await user.upload(picker(), file('a.pdf'));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('status').textContent).toBe('a.pdf added.');
  });

  it('can take the first document', async () => {
    const user = setup([]);
    expect(screen.getByText('No documents yet')).toBeDefined();
    await user.upload(picker(), file('a.pdf'));
    expect(rows()).toHaveLength(1);
  });
});

describe('dropping files on the page', () => {
  const files = (...names: string[]) => ({
    dataTransfer: { types: ['Files'], files: names.map(file) },
  });

  it('adds dropped files by the same rules as Upload', () => {
    setup();
    fireEvent.drop(document.body, files('a.pdf', 'notes.txt'));
    expect(screen.getByRole('status').textContent).toBe('a.pdf added.');
    expect(screen.getByRole('alert').textContent).toContain('notes.txt');
    expect(rows()).toHaveLength(3);
  });

  it('says to let go while files are over the page, and stops after', () => {
    setup();
    fireEvent.dragOver(document.body, files('a.pdf'));
    expect(screen.getByText('Let go to add the files')).toBeDefined();
    fireEvent.dragLeave(document.body, files());
    expect(screen.queryByText('Let go to add the files')).toBeNull();
  });

  it('keeps the browser from opening a dropped file', () => {
    setup();
    // fireEvent returns false when the default was prevented.
    expect(fireEvent.dragOver(document.body, files('a.pdf'))).toBe(false);
    expect(fireEvent.drop(document.body, files('a.pdf'))).toBe(false);
  });

  it('ignores dragged text', () => {
    setup();
    const text = { dataTransfer: { types: ['text/plain'], files: [] } };
    expect(fireEvent.dragOver(document.body, text)).toBe(true);
    expect(screen.queryByText('Let go to add the files')).toBeNull();
  });
});

describe('the upload box', () => {
  it('opens the file picker by mouse and by keyboard', async () => {
    const user = setup();
    const open = vi.spyOn(picker() as HTMLInputElement, 'click');
    const box = screen.getByRole('button', { name: /click to choose/ });
    await user.click(box);
    box.focus();
    await user.keyboard('{Enter}');
    expect(open).toHaveBeenCalledTimes(2);
  });

  it('is the only upload control', () => {
    setup();
    expect(
      screen.queryByRole('button', { name: 'Upload documents' })
    ).toBeNull();
  });
});
