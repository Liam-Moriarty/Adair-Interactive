import { notFound } from 'next/navigation';
import { NotAvailableYet } from '@/features/portal/data-mode';
import { loadSiteDetail } from '@/features/site/load';
import { EmailLink, PhoneLink } from '@/features/site/components/contact-links';
import { Empty, Section, Table } from '@/features/site/components/section';
import { TenantsSection } from '@/features/site/components/tenants-section';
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
        tenants={detail.tenants}
      />

      <TenantsSection
        siteId={detail.site.id}
        initial={detail.tenants}
        wardens={detail.wardens}
        levels={Array.from(
          { length: detail.facility.levels },
          (_, i) => `Level ${i + 1}`
        )}
      />

      <Section title="Site contacts">
        {detail.contacts === null ? (
          <NotAvailableYet change="Add contact" />
        ) : detail.contacts.length ? (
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
