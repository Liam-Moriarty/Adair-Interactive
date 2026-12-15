import type { IsoDate } from './site-detail';

/** A company-wide file, not tied to one site. */
export type CompanyDocument = {
  id: number;
  name: string;
  addedOn: IsoDate;
  sizeKb: number;
};

// Invented files. A few names are long on purpose: the current portal cuts
// them off, and this one must not.
const FILES: ReadonlyArray<[name: string, addedOn: IsoDate, sizeKb: number]> = [
  ['Master services agreement 2026.pdf', '2026-12-02', 1434],
  ['Head office assembly area.jpg', '2026-11-18', 820],
  ['Site list for annual review.xlsx', '2026-10-27', 96],
  ['Certificate of currency, public liability 2026-27.pdf', '2026-07-01', 312],
  [
    'Certificate of currency, workers compensation 2026-27.pdf',
    '2026-07-01',
    298,
  ],
  ['Emergency planning committee minutes June 2026.docx', '2026-06-19', 74],
  ['Purchase order terms.pdf', '2026-03-11', 188],
  [
    'Portfolio emergency planning policy, approved version for all distribution centres and office parks.pdf',
    '2026-02-05',
    2210,
  ],
  ['Emergency planning committee minutes November 2025.docx', '2025-11-21', 69],
  ['Contractor induction handbook.pdf', '2025-09-08', 6348],
  ['Certificate of currency, public liability 2025-26.pdf', '2025-07-01', 305],
  ['Evacuation chair locations.png', '2025-04-14', 1126],
  ['Training budget 2025.xlsx', '2025-01-30', 58],
  ['Master services agreement 2023.pdf', '2023-12-04', 1390],
];

// The only way the app reads company documents. Swap the body for an API or
// database call later; callers keep the same signature.
export async function getCompanyDocuments(): Promise<CompanyDocument[]> {
  return FILES.map(([name, addedOn, sizeKb], i) => ({
    id: FILES.length - i,
    name,
    addedOn,
    sizeKb,
  }));
}
