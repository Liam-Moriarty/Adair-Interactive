import type { Metadata } from 'next';
import { ReportView } from '@/features/reports/components/report-view';

export const metadata: Metadata = { title: 'Report · Adair Interactive' };

type Props = { params: Promise<{ id: string }> };

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  // Any other spelling of an ID (08, abc) is not found, like site IDs.
  return <ReportView id={/^[1-9]\d*$/.test(id) ? Number(id) : -1} />;
}
