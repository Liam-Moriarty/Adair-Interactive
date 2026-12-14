import { notFound } from 'next/navigation';
import { loadSiteDetail } from '@/features/site/load';
import { Section } from '@/features/site/components/section';
import { DocumentFolders } from '@/features/site/components/document-folders';

type Props = { params: Promise<{ id: string }> };

export default async function DocumentsPage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  return (
    <Section title="Documents">
      <DocumentFolders documents={detail.documents} />
    </Section>
  );
}
