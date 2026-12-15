import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { loadSiteDetail } from '@/features/site/load';
import { PageBar } from '@/features/portal/page-bar';
import { BackToSites } from '@/features/site/components/back-to-sites';
import { SiteHead } from '@/features/site/components/site-head';

type Props = { children: ReactNode; params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  return {
    title: `${detail?.site.name ?? 'Site not found'} · Adair Interactive`,
  };
}

export default async function SiteLayout({ children, params }: Props) {
  const detail = await loadSiteDetail((await params).id);
  if (!detail) notFound();
  return (
    <>
      <PageBar back={<BackToSites />} />
      <SiteHead site={detail.site} />
      <div className="space-y-6 pt-6 pb-12">{children}</div>
    </>
  );
}
