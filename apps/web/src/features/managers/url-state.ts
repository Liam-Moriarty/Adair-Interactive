import { MANAGER_VIEWS, type ManagerView } from './logic';

export type ManagersUrlState = {
  view: ManagerView;
  q: string;
  manager: number | null;
};

const isView = (value: string | null): value is ManagerView =>
  value !== null && (MANAGER_VIEWS as readonly string[]).includes(value);

export function parseManagersUrl(params: URLSearchParams): ManagersUrlState {
  const view = params.get('view');
  const manager = params.get('manager');
  return {
    view: isView(view) ? view : 'all',
    q: params.get('q') ?? '',
    manager: manager && /^[1-9]\d*$/.test(manager) ? Number(manager) : null,
  };
}

export function managersUrlSearch(state: ManagersUrlState): string {
  const params = new URLSearchParams();
  if (state.view !== 'all') params.set('view', state.view);
  if (state.q) params.set('q', state.q);
  if (state.manager !== null) params.set('manager', String(state.manager));
  const text = params.toString();
  return text ? `?${text}` : '';
}
