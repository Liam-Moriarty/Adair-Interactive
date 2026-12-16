import { downloadCsv } from '@/lib/csv';
import type { Report } from '@/lib/data/reports';
import type { SiteDetail } from '@/lib/data/site-detail';
import type { Manager } from '@/lib/data/types';
import { todayIso } from '@/features/site/format';
import { buildSections, reportCsv, reportFileName } from './logic';

/** Loaded only when a report is opened or exported, as it would be from a
 * real system. */
export async function loadReportSites(report: Report): Promise<SiteDetail[]> {
  const { getSiteDetails } = await import('@/lib/data/sites');
  return getSiteDetails(report.siteIds);
}

export async function exportReport(
  report: Report,
  managers: readonly Manager[]
) {
  const details = await loadReportSites(report);
  const sections = buildSections(report.types, details, managers, todayIso());
  downloadCsv(reportCsv(sections), reportFileName(report.title));
}
