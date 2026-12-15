import { mockSites } from './mock-sites';
import {
  buildSiteDetail,
  todayInSydney,
  toIso,
  type IsoDate,
} from './site-detail';

/** A visit coming up at one of the owner's sites. */
export type Notification = {
  id: string;
  kind: string;
  date: IsoDate;
  siteId: number;
  siteName: string;
};

const SHOWN = 5;

// The only way the app reads notifications. The sample ones are the soonest
// visits on the sample sites, so each matches the page it links to.
export async function getNotifications(
  today: Date = todayInSydney()
): Promise<Notification[]> {
  const from = toIso(today);
  return mockSites
    .flatMap((site) =>
      buildSiteDetail(site, today)
        .visits.filter((v) => v.stage === 'Scheduled' && v.date >= from)
        .map((v) => ({
          id: `${site.id}-${v.jobNumber}`,
          kind: v.kind,
          date: v.date,
          siteId: site.id,
          siteName: site.name,
        }))
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, SHOWN);
}
