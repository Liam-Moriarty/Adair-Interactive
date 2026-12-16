import { downloadCsv } from '@/lib/csv';
import type { Report } from '@/lib/data/reports';
import type { SiteDetail } from '@/lib/data/site-detail';
import type { Manager } from '@/lib/data/types';
import { withEdits, type SiteEdits } from '@/features/site/edits';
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
  managers: readonly Manager[],
  edits: SiteEdits
) {
  const found = await loadReportSites(report);
  const details = found.map((d) => withEdits(d, edits));
  const sections = buildSections(report.types, details, managers, todayIso());
  downloadCsv(reportCsv(sections), reportFileName(report.title));
}
