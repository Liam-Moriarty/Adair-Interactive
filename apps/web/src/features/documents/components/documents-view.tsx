'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  File,
  FileImage,
  FileSpreadsheet,
  FileText,
  Upload,
} from 'lucide-react';
import type { CompanyDocument } from '@/lib/data/company-documents';
import { formatDate, formatSize } from '@/features/site/format';
import {
  FilesNote,
  UnavailableFileButton,
} from '@/features/site/components/unavailable-file-button';
import { SearchField } from '@/features/sites/components/toolbar';
import { ACCEPT, checkFiles, fileKind, filterDocuments } from '../logic';
import { useDocuments } from '../store';
import { DocumentsHead } from './documents-states';

const ICONS = {
  PDF: FileText,
  Word: FileText,
  Excel: FileSpreadsheet,
  Image: FileImage,
};

const count = (n: number) => `${n} ${n === 1 ? 'document' : 'documents'}`;

export function DocumentsView({ initialQuery }: { initialQuery: string }) {
  const { documents, add } = useDocuments();
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState('');
  const [problems, setProblems] = useState<string[]>([]);
  const picker = useRef<HTMLInputElement>(null);
  const visible = filterDocuments(documents, query);

  // Keep the search in the address, so it survives a reload or a bookmark.
  useEffect(() => {
    const search = query ? `?${new URLSearchParams({ q: query })}` : '';
    if (window.location.search !== search)
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${search}`
      );
  }, [query]);

  const onChoose = (e: ChangeEvent<HTMLInputElement>) => {
    const result = checkFiles([...(e.target.files ?? [])]);
    // Emptied so the same file can be chosen again.
    e.target.value = '';
    const { accepted } = result;
    setProblems(result.problems);
    setStatus(
      accepted.length === 0
        ? ''
        : accepted.length === 1
          ? `${accepted[0]!.name} added.`
          : `${count(accepted.length)} added.`
    );
    if (accepted.length) {
      add(accepted);
      setQuery(''); // so the new files are in view
    }
  };

  return (
    <div className="pb-12">
      <DocumentsHead>
        <p className="text-sm text-muted-foreground">
          {query.trim()
            ? `Showing ${visible.length} of ${count(documents.length)}`
            : count(documents.length)}
        </p>
        <button
          type="button"
          onClick={() => picker.current?.click()}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:ml-auto md:h-10"
        >
          <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Upload documents
        </button>
        <input
          ref={picker}
          type="file"
          multiple
          accept={ACCEPT}
          tabIndex={-1}
          aria-label="Choose documents to upload"
          onChange={onChoose}
          className="sr-only"
        />
      </DocumentsHead>
      <p className="text-sm text-muted-foreground">
        Upload PDF, Word, Excel, JPG or PNG files, up to 20 MB each.
      </p>

      <p
        role="status"
        className="mt-2 min-h-5 text-sm font-medium break-all text-positive"
      >
        {status}
      </p>
      {problems.length > 0 && (
        <div
          role="alert"
          className="mt-2 rounded-md bg-critical-soft px-4 py-3 text-sm text-destructive"
        >
          <p className="font-medium">
            {problems.length === 1
              ? '1 file was not added'
              : `${problems.length} files were not added`}
          </p>
          <ul className="mt-1 list-disc pl-5 break-all">
            {problems.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {documents.length === 0 ? (
        <div className="mt-4 rounded-lg border border-border bg-surface px-6 py-8">
          <h2 className="font-display text-headline font-semibold">
            No documents yet
          </h2>
          <p className="mt-2 max-w-prose text-muted-foreground">
            Company files that don&apos;t belong to one site appear here. Use
            Upload documents to add the first.
          </p>
        </div>
      ) : (
        <>
          <div className="py-3">
            <SearchField
              value={query}
              onChange={setQuery}
              label="Search documents"
              placeholder="File name"
            />
          </div>
          {visible.length ? (
            <>
              <FilesNote />
              <ul
                aria-label="Documents"
                className="divide-y divide-border rounded-lg border border-border bg-surface"
              >
                {visible.map((d) => (
                  <DocumentRow key={d.id} document={d} />
                ))}
              </ul>
            </>
          ) : (
            <div className="rounded-lg border border-border bg-surface px-6 py-8">
              <h2 className="font-display text-headline font-semibold">
                No documents match
              </h2>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-4 h-11 rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
              >
                Clear search
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function DocumentRow({ document: d }: { document: CompanyDocument }) {
  const kind = fileKind(d.name);
  const Icon = kind ? ICONS[kind] : File;
  return (
    <li className="flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 gap-3">
        <Icon
          className="mt-0.5 size-5 shrink-0 text-muted-foreground"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="font-medium wrap-break-word">{d.name}</p>
          <p className="text-sm text-muted-foreground">
            {kind ?? 'File'} · added {formatDate(d.addedOn)} ·{' '}
            {formatSize(d.sizeKb)}
          </p>
        </div>
      </div>
      <UnavailableFileButton label="Download" fileName={d.name} />
    </li>
  );
}
