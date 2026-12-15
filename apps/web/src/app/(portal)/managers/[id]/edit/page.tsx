import type { Metadata } from 'next';
import { ManagerForm } from '@/features/managers/components/manager-form';

export const metadata: Metadata = {
  title: 'Edit manager · Adair Interactive',
};

type Props = { params: Promise<{ id: string }> };

export default async function EditManagerPage({ params }: Props) {
  const { id } = await params;
  // Any other spelling of an ID (08, abc) is not found, like site IDs.
  return <ManagerForm editId={/^[1-9]\d*$/.test(id) ? Number(id) : -1} />;
}
