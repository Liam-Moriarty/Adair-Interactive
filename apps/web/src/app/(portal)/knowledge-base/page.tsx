import type { Metadata } from 'next';
import { KnowledgeBaseView } from '@/features/knowledge-base/components/knowledge-base-view';

export const metadata: Metadata = {
  title: 'Knowledge base · Adair Interactive',
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function KnowledgeBasePage({ searchParams }: Props) {
  const { q } = await searchParams;
  return <KnowledgeBaseView initialQuery={typeof q === 'string' ? q : ''} />;
}
