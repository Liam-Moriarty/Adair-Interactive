import { notFound } from 'next/navigation';
import { loadSiteDetail } from '@/features/site/load';
import { EmailLink, PhoneLink } from '@/features/site/components/contact-links';
import { Empty, Section, Table } from '@/features/site/components/section';
import { WardensSection } from '@/features/site/components/wardens-section';

type Props = { params: Promise<{ id: string }> };

export default async function PeoplePage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();

  return (
    <>
      <WardensSection
        siteId={detail.site.id}
        initial={detail.wardens}
        tenancies={detail.tenants.map(({ name, levels }) => ({ name, levels }))}
      />

      <Section title="Tenants">
        {detail.tenants.length ? (
          <Table
            layout="stack"
            head={['Business', 'Level or unit', 'Contact', 'Phone', 'Email']}
            rows={detail.tenants.map((t) => [
              <span key="n" className="font-medium">
                {t.name}
              </span>,
              t.levels.join(', '),
              t.contactName,
              <PhoneLink key="p" n={t.phone} />,
              <EmailLink key="e" e={t.email} />,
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
              <PhoneLink key="p" n={c.phone} />,
              <EmailLink key="e" e={c.email} />,
            ])}
          />
        ) : (
          <Empty>No site contacts recorded.</Empty>
        )}
      </Section>
    </>
  );
}
