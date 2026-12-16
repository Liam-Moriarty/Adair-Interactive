'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SearchField } from '@/features/sites/components/toolbar';
import { useWideScreen } from '@/features/sites/components/use-wide-screen';
import {
  filterManagers,
  MANAGER_VIEWS,
  VIEW_LABELS,
  viewCounts,
  type ManagerView,
} from '../logic';
import { useManagers } from '../store';
import {
  managersUrlSearch,
  parseManagersUrl,
  type ManagersUrlState,
} from '../url-state';
import { ManagerList } from './manager-list';
import { ManagerPanel } from './manager-panel';
import { ADD_BUTTON, ManagersEmpty } from './managers-states';
import { SampleMark } from '@/features/portal/data-mode';
import { useAddress } from '@/features/portal/use-address';
import { PageBar } from '@/features/portal/page-bar';

const people = (n: number) => `${n} ${n === 1 ? 'manager' : 'managers'}`;

export function ManagersView({ initial }: { initial: ManagersUrlState }) {
  const { managers, sites, notice, remove, restore } = useManagers();
  const address = useAddress();
  const [state, setState] = useState(() =>
    address ? parseManagersUrl(address) : initial
  );
  const wide = useWideScreen();
  const listRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const focusStatus = useRef(false);
  const [shown, setShown] = useState('');

  // The status line starts empty and is filled a moment later, so screen
  // readers announce a message set before this page appeared (after Save).
  // Emptying it first lets the same words be announced again.
  useEffect(() => {
    if (!notice) return;
    const empty = setTimeout(() => setShown(''), 0);
    const fill = setTimeout(() => setShown(notice.text), 60);
    return () => {
      clearTimeout(empty);
      clearTimeout(fill);
    };
  }, [notice]);

  // After Remove or Restore the panel closes, so focus goes to the message
  // that says what happened, not to the top of the page.
  useEffect(() => {
    if (shown && focusStatus.current) {
      focusStatus.current = false;
      statusRef.current?.focus();
    }
  }, [shown]);

  const counts = useMemo(() => viewCounts(managers), [managers]);
  const visible = useMemo(
    () => filterManagers(managers, state.view, state.q),
    [managers, state.view, state.q]
  );
  const chosen = visible.find((m) => m.id === state.manager) ?? null;

  // A chosen manager who leaves the result (removed, restored, filtered out)
  // closes the panel. Adjusting state during render, as React recommends.
  if (state.manager !== null && chosen === null) {
    setState((prev) => ({ ...prev, manager: null }));
  }

  // Keep the address in step, so a view can be bookmarked and shared.
  useEffect(() => {
    const search = managersUrlSearch(state);
    if (window.location.search !== search) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${search}`
      );
    }
  }, [state]);

  // The browser's Back button closes a panel opened on a narrow screen.
  useEffect(() => {
    const onPopState = () =>
      setState(parseManagersUrl(new URLSearchParams(window.location.search)));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // After closing the panel, return focus to the manager's row.
  const returnFocusTo = useRef<number | null>(null);
  useEffect(() => {
    const id = returnFocusTo.current;
    if (id === null || state.manager !== null) return;
    returnFocusTo.current = null;
    const link = listRef.current?.querySelector<HTMLElement>(
      `a[href="?manager=${id}"]`
    );
    link?.scrollIntoView?.({ block: 'center' });
    link?.focus({ preventScroll: true });
  });

  const update = (next: Partial<ManagersUrlState>) =>
    setState((prev) => ({ ...prev, ...next }));

  const select = (id: number) => {
    if (wide === false) {
      window.history.pushState(
        null,
        '',
        `${window.location.pathname}${managersUrlSearch({ ...state, manager: id })}`
      );
    }
    update({ manager: id });
  };

  const close = () => {
    returnFocusTo.current = state.manager;
    update({ manager: null });
  };

  const filtered = state.view !== 'all' || state.q.trim() !== '';
  const sentence = filtered
    ? `Showing ${visible.length} of ${people(counts.all)}`
    : counts['login-off']
      ? `${people(counts.all)}, ${counts['login-off']} with login off`
      : people(counts.all);

  const panelOnly = wide === false && chosen !== null;
  const panel = chosen && (
    <ManagerPanel
      key={chosen.id}
      manager={chosen}
      sites={sites}
      onRemove={() => {
        focusStatus.current = true;
        remove(chosen.id);
      }}
      onRestore={() => {
        focusStatus.current = true;
        restore(chosen.id);
      }}
      onBack={panelOnly ? close : undefined}
      onClose={panelOnly ? undefined : close}
    />
  );

  return (
    <>
      <PageBar
        title="Managers"
        subtitle={
          <p className="md:truncate">
            {sentence} <SampleMark />
          </p>
        }
        search={
          managers.length > 0 && !panelOnly ? (
            <SearchField
              value={state.q}
              onChange={(q) => update({ q })}
              label="Search managers"
              placeholder="Name, username or email"
            />
          ) : undefined
        }
      />
      <div className="pt-3 pb-12">
        <p
          ref={statusRef}
          role="status"
          aria-live="polite"
          tabIndex={-1}
          className="mb-1 min-h-5 text-sm font-medium text-positive focus:outline-none"
        >
          {shown}
        </p>

        {managers.length === 0 ? (
          <ManagersEmpty />
        ) : (
          <>
            {!panelOnly && (
              <div className="flex flex-wrap items-center gap-3 pb-3">
                <ViewChips
                  view={state.view}
                  counts={counts}
                  onChange={(view) => update({ view })}
                />
                <Link
                  href="/managers/new"
                  className={cn(ADD_BUTTON, 'md:ml-auto')}
                >
                  <Plus
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Add manager
                </Link>
              </div>
            )}

            {panelOnly ? (
              panel
            ) : visible.length === 0 ? (
              <NoMatch
                removedView={state.view === 'removed' && !state.q.trim()}
                onShowAll={() => update({ view: 'all', q: '' })}
                onClearSearch={
                  state.q.trim() ? () => update({ q: '' }) : undefined
                }
              />
            ) : (
              <div
                className={`sites-layout${wide && chosen ? '' : ' no-panel'}`}
              >
                <div ref={listRef} className="min-w-0">
                  <ManagerList
                    managers={visible}
                    selectedId={chosen?.id ?? null}
                    onSelect={select}
                  />
                </div>
                {wide && chosen && (
                  <div className="self-start lg:sticky lg:top-22">{panel}</div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function ViewChips({
  view,
  counts,
  onChange,
}: {
  view: ManagerView;
  counts: Record<ManagerView, number>;
  onChange: (view: ManagerView) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Show managers"
      className="-mx-4 flex gap-2 no-scrollbar overflow-x-auto px-4 py-1.5 md:mx-0 md:px-0"
    >
      {MANAGER_VIEWS.map((v) => {
        const pressed = view === v;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={pressed}
            disabled={counts[v] === 0 && !pressed}
            onClick={() => onChange(v)}
            className={
              pressed
                ? 'relative inline-flex h-8 shrink-0 items-center gap-2 rounded-full border border-foreground bg-foreground px-3 text-sm font-medium text-surface before:absolute before:inset-x-0 before:-inset-y-1.5'
                : 'relative inline-flex h-8 shrink-0 items-center gap-2 rounded-full border border-input bg-surface px-3 text-sm font-medium text-muted-foreground before:absolute before:inset-x-0 before:-inset-y-1.5 hover:bg-muted disabled:opacity-50'
            }
          >
            {VIEW_LABELS[v]}{' '}
            <span className="tabular-nums opacity-80">{counts[v]}</span>
          </button>
        );
      })}
    </div>
  );
}

function NoMatch({
  removedView,
  onShowAll,
  onClearSearch,
}: {
  removedView: boolean;
  onShowAll: () => void;
  onClearSearch?: () => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface px-6 py-8">
      <h2 className="font-display text-headline font-semibold">
        {removedView ? 'No removed managers.' : 'No managers match'}
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {onClearSearch && (
          <button
            type="button"
            onClick={onClearSearch}
            className="h-11 rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
          >
            Clear search
          </button>
        )}
        <button
          type="button"
          onClick={onShowAll}
          className="h-11 rounded-md px-3 text-sm font-medium text-primary hover:bg-muted md:h-10"
        >
          Show all managers
        </button>
      </div>
    </div>
  );
}
