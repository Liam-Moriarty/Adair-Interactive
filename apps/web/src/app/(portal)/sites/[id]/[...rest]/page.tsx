import { notFound } from 'next/navigation';

// Any unknown path under a site (a mistyped tab) shows "Site not found".
export default function UnknownSitePath() {
  notFound();
}
