import type { Metadata } from 'next';
import { ManagerForm } from '@/features/managers/components/manager-form';

export const metadata: Metadata = {
  title: 'Add a manager · Adair Interactive',
};

export default function NewManagerPage() {
  return <ManagerForm />;
}
