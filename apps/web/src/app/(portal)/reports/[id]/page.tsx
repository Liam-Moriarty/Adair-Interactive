import type { Metadata } from 'next';
import { ReportView } from '@/features/reports/components/report-view';

export const metadata: Metadata = { title: 'Report · Adair Interactive' };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ReportPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { print } = await searchParams;
  // Any other spelling of an ID (08, abc) is not found, like site IDs.
  return (
    <ReportView
      id={/^[1-9]\d*$/.test(id) ? Number(id) : -1}
      printOnOpen={print === '1'}
    />
  );
}
