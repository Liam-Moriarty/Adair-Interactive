import type { Metadata } from 'next';
import { ManagersView } from '@/features/managers/components/managers-view';
import { parseManagersUrl } from '@/features/managers/url-state';

export const metadata: Metadata = {
  title: 'Managers · Adair Interactive',
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ManagersPage({ searchParams }: Props) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === 'string') params.set(key, value);
  }
  return <ManagersView initial={parseManagersUrl(params)} />;
}
