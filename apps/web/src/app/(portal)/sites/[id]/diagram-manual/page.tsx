import { notFound } from 'next/navigation';
import { loadSiteDetail } from '@/features/site/load';
import { formatDate, todayIso } from '@/features/site/format';
import { Empty, Section } from '@/features/site/components/section';
import {
  FilesNote,
  UnavailableFileButton,
} from '@/features/site/components/unavailable-file-button';

type Props = { params: Promise<{ id: string }> };

export default async function DiagramManualPage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  const today = todayIso();
  const groups = [
    {
      kind: 'diagram' as const,
      title: 'Evacuation diagrams',
      none: 'No evacuation diagram on record.',
    },
    {
      kind: 'manual' as const,
      title: 'Emergency procedures manual',
      none: 'No emergency manual on record.',
    },
  ];

  return (
    <>
      {groups.map((g, i) => {
        const files = detail.files.filter((f) => f.kind === g.kind);
        return (
          <Section sample key={g.kind} title={g.title}>
            {i === 0 && <FilesNote />}
            {files.length ? (
              <ul className="divide-y divide-border">
                {files.map((f) => (
                  <li
                    key={f.fileName}
                    className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium break-all">{f.fileName}</p>
                      <p className="text-sm text-muted-foreground">
                        {f.area} · developed {formatDate(f.developedOn)} ·{' '}
                        {f.validUntil >= today ? (
                          <>valid until {formatDate(f.validUntil)}</>
                        ) : (
                          <span className="font-medium text-attention-ink">
                            expired {formatDate(f.validUntil)}
                          </span>
                        )}
                      </p>
                    </div>
                    <UnavailableFileButton label="Open" fileName={f.fileName} />
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>{g.none}</Empty>
            )}
          </Section>
        );
      })}
    </>
  );
}
