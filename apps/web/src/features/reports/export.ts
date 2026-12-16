import { downloadCsv, downloadName, withTestNote } from '@/lib/csv';
import type { Report } from '@/lib/data/reports';
import type { SiteDetail } from '@/lib/data/site-detail';
import type { Manager } from '@/lib/data/types';
import { withEdits, type SiteEdits } from '@/features/site/edits';
import { todayIso } from '@/features/site/format';
import { reportSites } from './actions';
import { buildSections, reportCsv, reportFileName } from './logic';

/** Loaded only when a report is opened or exported, as it would be from a
 * real system. */
export async function loadReportSites(report: Report): Promise<SiteDetail[]> {
  return reportSites(report.siteIds);
}

export async function exportReport(
  report: Report,
  managers: readonly Manager[],
  edits: SiteEdits,
  uat: boolean
) {
  const found = await loadReportSites(report);
  const details = found.map((d) => withEdits(d, edits));
  const sections = buildSections(report.types, details, managers, todayIso());
  downloadCsv(
    withTestNote(reportCsv(sections), uat),
    downloadName(reportFileName(report.title), uat)
  );
}
