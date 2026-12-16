import 'server-only';
import { uatData, type UatData } from '@/lib/simpro/load';
import { mockSites } from './mock-sites';
import {
  buildSiteDetail,
  todayInSydney,
  type ComplianceTraining,
  type SiteDetail,
} from './site-detail';
import type { Site } from './types';

// The only way the app reads site data: from Simpro UAT when its settings are
// there (docs/superpowers/specs/2026-12-17-simpro-uat-data-design.md), else
// invented. Callers keep the same signatures either way.
export async function getSites(): Promise<Site[]> {
  const uat = await uatData();
  return structuredClone(uat ? uat.sites : [...mockSites]);
}

const NEVER_TRAINED: ComplianceTraining[] = (
  ['training', 'exercise'] as const
).map((kind) => ({
  kind,
  lastDone: null,
  frequency: 'Annually',
  nextDue: null,
}));

/** Simpro's half over the invented half. */
function fromUat(site: Site, { training }: UatData, today: Date): SiteDetail {
  const detail = buildSiteDetail(site, today);
  const its = training.get(site.id);
  return {
    ...detail,
    compliance: {
      ...detail.compliance,
      trainings: structuredClone(its?.trainings ?? NEVER_TRAINED),
    },
    visits: structuredClone(its?.visits ?? []),
    // Simpro has both, but there is no tool to read them yet.
    contacts: null,
    documents: null,
  };
}

/** Several sites at once, in the order asked for. Unknown ones are left
 * out. */
export async function getSiteDetails(
  ids: readonly number[],
  today: Date = todayInSydney()
): Promise<SiteDetail[]> {
  const uat = await uatData();
  const sites = new Map((uat?.sites ?? mockSites).map((s) => [s.id, s]));
  return ids.flatMap((id) => {
    const found = sites.get(id);
    if (!found) return [];
    const site = structuredClone(found);
    return uat ? fromUat(site, uat, today) : buildSiteDetail(site, today);
  });
}

export async function getSiteDetail(
  id: number,
  today: Date = todayInSydney()
): Promise<SiteDetail | undefined> {
  return (await getSiteDetails([id], today))[0];
}

export async function getSite(id: number): Promise<Site | undefined> {
  return (await getSites()).find((s) => s.id === id);
}
