import { notFound } from 'next/navigation';
import type { Warden } from '@/lib/data/site-detail';
import { loadSiteDetail } from '@/features/site/load';
import { formatDate } from '@/features/site/format';
import { Empty, Section, Table } from '@/features/site/components/section';

type Props = { params: Promise<{ id: string }> };

const Phone = ({ n }: { n: string }) => (
  <a
    href={`tel:${n.replace(/\s/g, '')}`}
    className="whitespace-nowrap text-primary hover:underline"
  >
    {n}
  </a>
);
const Email = ({ e }: { e: string }) => (
  <a href={`mailto:${e}`} className="break-all text-primary hover:underline">
    {e}
  </a>
);

function WardenTable({ wardens }: { wardens: Warden[] }) {
  return (
    <Table
      layout="stack"
      head={[
        'Position',
        'Name',
        'Tenancy',
        'Level',
        'Phone',
        'Email',
        'Training',
      ]}
      rows={wardens.map((w) => [
        w.position,
        <span key="n" className="font-medium">
          {w.name}
        </span>,
        w.tenancy,
        w.level,
        <Phone key="p" n={w.phone} />,
        <Email key="e" e={w.email} />,
        <span key="t" className="whitespace-nowrap">
          {w.trainingLevel}, {formatDate(w.trainedOn)}
        </span>,
      ])}
    />
  );
}

export default async function PeoplePage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  const team = detail.wardens.filter(
    (w) => w.group === 'emergency-management-team'
  );
  const eco = detail.wardens.filter(
    (w) => w.group === 'emergency-control-organisation'
  );
  const tenancies = [...new Set(eco.map((w) => w.tenancy))].sort();

  return (
    <>
      <Section title="Wardens">
        <h3 className="mt-2 mb-1 font-medium">Emergency Management Team</h3>
        {team.length ? (
          <WardenTable wardens={team} />
        ) : (
          <Empty>No team members recorded.</Empty>
        )}
        <h3 className="mt-5 mb-1 font-medium">
          Emergency Control Organisation
        </h3>
        {tenancies.length ? (
          tenancies.map((t) => (
            <div key={t} className="mt-3">
              <h4 className="mb-1 text-sm text-muted-foreground">{t}</h4>
              <WardenTable wardens={eco.filter((w) => w.tenancy === t)} />
            </div>
          ))
        ) : (
          <Empty>No wardens recorded.</Empty>
        )}
      </Section>

      <Section title="Tenants">
        {detail.tenants.length ? (
          <Table
            layout="stack"
            head={['Business', 'Level or unit', 'Contact', 'Phone', 'Email']}
            rows={detail.tenants.map((t) => [
              <span key="n" className="font-medium">
                {t.name}
              </span>,
              t.level,
              t.contactName,
              <Phone key="p" n={t.phone} />,
              <Email key="e" e={t.email} />,
            ])}
          />
        ) : (
          <Empty>No tenants recorded.</Empty>
        )}
      </Section>

      <Section title="Site contacts">
        {detail.contacts.length ? (
          <Table
            layout="stack"
            head={['Name', 'Position', 'Department', 'Phone', 'Email']}
            rows={detail.contacts.map((c) => [
              <span key="n" className="font-medium">
                {c.title} {c.name}
              </span>,
              c.position,
              c.department,
              <Phone key="p" n={c.phone} />,
              <Email key="e" e={c.email} />,
            ])}
          />
        ) : (
          <Empty>No site contacts recorded.</Empty>
        )}
      </Section>
    </>
  );
}
