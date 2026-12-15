import { describe, expect, it } from 'vitest';
import { checkFiles, fileKind, filterDocuments } from './logic';

const doc = (id: number, name: string, addedOn: string) => ({
  id,
  name,
  addedOn,
  sizeKb: 10,
});

describe('filterDocuments', () => {
  const docs = [
    doc(1, 'Old plan.pdf', '2024-01-01'),
    doc(2, 'Contract.docx', '2026-02-01'),
    doc(3, 'New plan.pdf', '2026-02-01'),
  ];

  it('puts the newest first, and the last added first on the same day', () => {
    expect(filterDocuments(docs, '').map((d) => d.id)).toEqual([3, 2, 1]);
  });

  it('matches part of the name, ignoring case and outer spaces', () => {
    expect(filterDocuments(docs, ' PLAN ').map((d) => d.id)).toEqual([3, 1]);
  });
});

describe('fileKind', () => {
  it('reads the type from the last extension, ignoring case', () => {
    expect(fileKind('a.b.PDF')).toBe('PDF');
    expect(fileKind('a.docx')).toBe('Word');
    expect(fileKind('a.xlsx')).toBe('Excel');
    expect(fileKind('a.jpeg')).toBe('Image');
    expect(fileKind('a.pdf.exe')).toBeNull();
    expect(fileKind('pdf')).toBeNull();
  });
});

describe('checkFiles', () => {
  const MB = 1024 * 1024;

  it('accepts good files and gives a reason for each of the others', () => {
    const { accepted, problems } = checkFiles([
      { name: 'plan.pdf', size: 20 * MB },
      { name: 'big.pdf', size: 20 * MB + 1 },
      { name: 'notes.txt', size: 5 },
    ]);
    expect(accepted).toEqual([{ name: 'plan.pdf', sizeKb: 20480 }]);
    expect(problems).toEqual([
      'big.pdf: larger than 20 MB.',
      'notes.txt: use a PDF, Word, Excel, JPG or PNG file.',
    ]);
  });
});
