import type { CompanyDocument } from '@/lib/data/company-documents';

export type FileKind = 'PDF' | 'Word' | 'Excel' | 'Image';

const KINDS: Record<string, FileKind> = {
  pdf: 'PDF',
  doc: 'Word',
  docx: 'Word',
  xls: 'Excel',
  xlsx: 'Excel',
  jpg: 'Image',
  jpeg: 'Image',
  png: 'Image',
};

/** For the file picker, so it offers the files the page accepts. */
export const ACCEPT = Object.keys(KINDS)
  .map((ext) => `.${ext}`)
  .join(',');

const MAX_MB = 20;

/** The type by the name's last extension; null when it isn't accepted. */
export function fileKind(name: string): FileKind | null {
  const ext = name.match(/\.([^.]+)$/)?.[1]?.toLowerCase();
  return (ext && KINDS[ext]) || null;
}

/** Newest first; on the same day, the last added first. */
export function filterDocuments(
  documents: readonly CompanyDocument[],
  query: string
): CompanyDocument[] {
  const q = query.trim().toLocaleLowerCase('en-AU');
  return documents
    .filter((d) => d.name.toLocaleLowerCase('en-AU').includes(q))
    .sort((a, b) => b.addedOn.localeCompare(a.addedOn) || b.id - a.id);
}

export type NewDocument = Pick<CompanyDocument, 'name' | 'sizeKb'>;

/** Splits chosen files into those that can be added and the reasons the
 * others can't. Looks at name and size only, never the content. */
export function checkFiles(
  files: ReadonlyArray<{ name: string; size: number }>
): { accepted: NewDocument[]; problems: string[] } {
  const accepted: NewDocument[] = [];
  const problems: string[] = [];
  for (const { name, size } of files) {
    if (!fileKind(name))
      problems.push(`${name}: use a PDF, Word, Excel, JPG or PNG file.`);
    else if (size > MAX_MB * 1024 * 1024)
      problems.push(`${name}: larger than ${MAX_MB} MB.`);
    else accepted.push({ name, sizeKb: Math.max(1, Math.round(size / 1024)) });
  }
  return { accepted, problems };
}
