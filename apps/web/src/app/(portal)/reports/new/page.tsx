import type { Metadata } from 'next';
import { ReportForm } from '@/features/reports/components/report-form';

export const metadata: Metadata = { title: 'New report · Adair Interactive' };

export default function NewReportPage() {
  return <ReportForm />;
}
