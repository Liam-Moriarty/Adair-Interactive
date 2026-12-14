import { notFound } from 'next/navigation';
import { loadSiteDetail } from '@/features/site/load';
import { todayIso } from '@/features/site/format';
import { TrainingVisits } from '@/features/site/components/training-visits';

type Props = { params: Promise<{ id: string }> };

export default async function TrainingPage({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  return <TrainingVisits visits={detail.visits} today={todayIso()} />;
}
