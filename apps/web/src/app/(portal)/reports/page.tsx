import type { Metadata } from 'next';
import { ReportsView } from '@/features/reports/components/reports-view';

export const metadata: Metadata = { title: 'Reports · Adair Interactive' };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ReportsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  return <ReportsView initialQuery={typeof q === 'string' ? q : ''} />;
}
