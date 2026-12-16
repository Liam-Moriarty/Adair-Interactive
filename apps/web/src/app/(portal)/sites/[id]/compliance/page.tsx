import { notFound } from 'next/navigation';
import { loadSiteDetail } from '@/features/site/load';
import { formatDate, todayIso } from '@/features/site/format';
import {
  Empty,
  MetWord,
  Section,
  Table,
} from '@/features/site/components/section';

type Props = { params: Promise<{ id: string }> };

const DOC_LABEL = { diagram: 'Evacuation diagram', manual: 'Emergency manual' };
const TRAINING_LABEL = { training: 'Training', exercise: 'Exercise' };

export default async function CompliancePage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  const today = todayIso();
  const { documents, trainings } = detail.compliance;

  if (detail.site.checks === null) {
    return (
      <Section title="Compliance">
        <Empty>No compliance data for this site yet.</Empty>
      </Section>
    );
  }

  return (
    <>
      <Section sample title="Diagram and manual">
        {documents.length ? (
          <Table
            head={['Type', 'File name', 'Uploaded', 'Valid until', 'Status']}
            rows={documents.map((d) => [
              DOC_LABEL[d.kind],
              <span key="f" className="break-all">
                {d.fileName}
              </span>,
              formatDate(d.uploadedOn),
              formatDate(d.validUntil),
              <MetWord key="m" met={d.validUntil >= today} />,
            ])}
          />
        ) : (
          <Empty>No diagram or manual on record.</Empty>
        )}
      </Section>
      <Section title="Training and exercise">
        {trainings.length ? (
          <Table
            head={['Type', 'Last done', 'Frequency', 'Next due', 'Status']}
            rows={trainings.map((t) => [
              TRAINING_LABEL[t.kind],
              t.lastDone ? formatDate(t.lastDone) : 'Never',
              t.frequency,
              t.nextDue ? formatDate(t.nextDue) : '—',
              <MetWord
                key="m"
                met={Boolean(t.nextDue && t.nextDue >= today)}
              />,
            ])}
          />
        ) : (
          <Empty>No training or exercise on record.</Empty>
        )}
      </Section>
    </>
  );
}
