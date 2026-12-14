import type { IsoDate, SiteDetail } from '@/lib/data/site-detail';

export type ReportItem = {
  label: string;
  met: boolean;
  /** One kind of date for every row, so the column reads one way. */
  validUntil: IsoDate | null;
};

/** The four rows of the annual compliance report, in the report's order. */
export function reportItems(
  compliance: SiteDetail['compliance'],
  today: IsoDate
): ReportItem[] {
  const doc = (kind: 'diagram' | 'manual') =>
    compliance.documents.find((d) => d.kind === kind)?.validUntil ?? null;
  const due = (kind: 'training' | 'exercise') =>
    compliance.trainings.find((t) => t.kind === kind)?.nextDue ?? null;
  const item = (label: string, validUntil: IsoDate | null) => ({
    label,
    met: validUntil !== null && validUntil >= today,
    validUntil,
  });
  return [
    item('Diagrams are valid within a 5 year period', doc('diagram')),
    item('Emergency manual is valid within a 5 year period', doc('manual')),
    item('Training has been conducted on site', due('training')),
    item('Evacuation exercise has been conducted on site', due('exercise')),
  ];
}
