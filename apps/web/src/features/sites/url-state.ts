import { VIEWS, type View } from './logic';

export type SitesUrlState = { view: View; q: string; site: number | null };

const isView = (value: string | null): value is View =>
  value !== null && (VIEWS as readonly string[]).includes(value);

export function parseSitesUrl(params: URLSearchParams): SitesUrlState {
  const view = params.get('view');
  const site = params.get('site');
  return {
    view: isView(view) ? view : 'all',
    q: params.get('q') ?? '',
    site: site && /^\d+$/.test(site) ? Number(site) : null,
  };
}

export function sitesUrlSearch(state: SitesUrlState): string {
  const params = new URLSearchParams();
  if (state.view !== 'all') params.set('view', state.view);
  if (state.q) params.set('q', state.q);
  if (state.site !== null) params.set('site', String(state.site));
  const text = params.toString();
  return text ? `?${text}` : '';
}
