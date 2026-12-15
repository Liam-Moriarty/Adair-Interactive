import type { Metadata } from 'next';
import { DocumentsView } from '@/features/documents/components/documents-view';

export const metadata: Metadata = {
  title: 'Documents · Adair Interactive',
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DocumentsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  return <DocumentsView initialQuery={typeof q === 'string' ? q : ''} />;
}
