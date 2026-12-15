'use client';

import type { SiteDocument } from '@/lib/data/site-detail';
import { formatDate, groupDocuments } from '../format';
import { FilteredList } from './filtered-list';
import { FilesNote, UnavailableFileButton } from './unavailable-file-button';

const size = (kb: number) =>
  kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

export function DocumentFolders({ documents }: { documents: SiteDocument[] }) {
  if (!documents.length) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        No documents on record.
      </p>
    );
  }
  return (
    <FilteredList
      items={documents}
      label="Search documents"
      placeholder="File name"
      matches={(d, q) => d.name.toLocaleLowerCase('en-AU').includes(q)}
      noMatch="No documents match."
      render={(items) => (
        <div className="space-y-5">
          <FilesNote />
          {groupDocuments(items).map((g) => (
            <div key={g.folder}>
              <h3 className="font-display text-key font-semibold text-muted-foreground uppercase">
                {g.folder}
              </h3>
              <ul className="divide-y divide-border">
                {g.files.map((f) => (
                  <li
                    key={f.name}
                    className="flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium break-all">{f.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(f.date)} · {size(f.sizeKb)}
                      </p>
                    </div>
                    <UnavailableFileButton label="Download" fileName={f.name} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    />
  );
}
