'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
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
import { NotAvailableYet, useUat } from '@/features/portal/data-mode';
import { useAddress } from '@/features/portal/use-address';
import { PageBar } from '@/features/portal/page-bar';

const ICONS = {
  PDF: FileText,
  Word: FileText,
  Excel: FileSpreadsheet,
  Image: FileImage,
};

const count = (n: number) => `${n} ${n === 1 ? 'document' : 'documents'}`;

export function DocumentsView({ initialQuery }: { initialQuery: string }) {
  // Company documents are in Simpro, so in UAT mode there is nothing to list
  // and nowhere to upload.
  return useUat() ? (
    <>
      <PageBar title="Documents" />
      <div className="pt-6 pb-12">
        <div className="rounded-lg border border-border bg-surface px-6 py-5">
          <NotAvailableYet change="Upload documents" />
        </div>
      </div>
    </>
  ) : (
    <Documents initialQuery={initialQuery} />
  );
}

function Documents({ initialQuery }: { initialQuery: string }) {
  const { documents, add } = useDocuments();
  const address = useAddress();
  const [query, setQuery] = useState(address?.get('q') ?? initialQuery);
  const [status, setStatus] = useState('');
  const [problems, setProblems] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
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

  const addFiles = useCallback(
    (files: File[]) => {
      const { accepted, problems: refused } = checkFiles(files);
      setProblems(refused);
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
    },
    [add]
  );

  const onChoose = (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    // Emptied so the same file can be chosen again.
    e.target.value = '';
    addFiles(files);
  };

  // The whole window takes the drop: a file let go just outside a small box
  // would make the browser open it and leave the page.
  useEffect(() => {
    const hasFiles = (e: DragEvent) =>
      e.dataTransfer?.types.includes('Files') ?? false;
    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(true);
    };
    const onDragLeave = (e: DragEvent) => {
      // Empty only when the pointer leaves the window, not between elements.
      if (!e.relatedTarget) setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(false);
      addFiles([...(e.dataTransfer?.files ?? [])]);
      // Dropped from far down the list, the result would be out of sight.
      statusRef.current?.scrollIntoView?.({ block: 'center' });
    };
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [addFiles]);

  return (
    <>
      <PageBar
        title="Documents"
        subtitle={
          <p className="md:truncate">
            {query.trim()
              ? `Showing ${visible.length} of ${count(documents.length)}`
              : count(documents.length)}
          </p>
        }
        search={
          documents.length > 0 ? (
            <SearchField
              value={query}
              onChange={setQuery}
              label="Search documents"
              placeholder="File name"
            />
          ) : undefined
        }
      />
      <div className="pt-6 pb-12">
        {/* One control for both ways in: drop files, or press it to choose them. */}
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
        <button
          type="button"
          onClick={() => picker.current?.click()}
          className={
            dragging
              ? 'sticky top-4 z-10 md:top-22 flex w-full flex-col items-center gap-1 rounded-lg border-2 border-dashed border-primary bg-muted px-4 py-6'
              : 'flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed border-input px-4 py-6 hover:border-primary hover:bg-muted'
          }
        >
          <Upload
            className="size-5 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {dragging ? (
            <span className="font-medium">Let go to add the files</span>
          ) : (
            <>
              <span className="hidden font-medium md:inline">
                Drag files here, or click to choose
              </span>
              {/* Touch screens can't drag files in. */}
              <span className="font-medium md:hidden">
                Choose files to upload
              </span>
            </>
          )}
          <span className="text-sm text-muted-foreground">
            PDF, Word, Excel, JPG or PNG, up to 20 MB each.
          </span>
        </button>

        <p
          ref={statusRef}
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
              Company files that don&apos;t belong to one site appear here. Add
              the first with the box above.
            </p>
          </div>
        ) : (
          <>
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
    </>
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
