'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CheckKey, Site } from '@/lib/data/types';
import { csvFileName, sitesToCsv } from '../csv';
import {
  filterSites,
  groupBySuburb,
  missingCounts,
  missingView,
  stateCounts,
  withData,
  type View,
} from '../logic';
import {
  parseSitesUrl,
  sitesUrlSearch,
  type SitesUrlState,
} from '../url-state';
import { CheckTotals } from './check-totals';
import { StatusMark } from './marks';
import { SiteList, suburbAnchor } from './site-list';
import { SitePanel } from './site-panel';
import { NoResults, PageHead } from './sites-states';
import { ExportButton, SearchField, StateChips } from './toolbar';
import { SuburbIndex, SuburbSelect } from './suburb-index';
import { useWideScreen } from './use-wide-screen';

/** Below this many sites the totals, search, chips and index are left out. */
const SMALL_PORTFOLIO = 8;

const activeCheck = (view: View): CheckKey | null =>
  view.startsWith('missing-') ? (view.slice(8) as CheckKey) : null;

function downloadCsv(sites: Site[]) {
  const blob = new Blob([sitesToCsv(sites)], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = csvFileName(new Date());
  link.click();
  // Safari needs the URL a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type SitesViewProps = { sites: Site[]; initial: SitesUrlState };

export function SitesView({ sites, initial }: SitesViewProps) {
  const [state, setState] = useState(initial);
  const [exported, setExported] = useState<number | null>(null);
  const [currentSuburb, setCurrentSuburb] = useState<string | null>(null);
  const wide = useWideScreen();
  const listRef = useRef<HTMLDivElement>(null);

  const small = sites.length < SMALL_PORTFOLIO;
  const view = small ? 'all' : state.view;
  const query = small ? '' : state.q;

  const counts = useMemo(() => stateCounts(sites), [sites]);
  const missing = useMemo(() => missingCounts(sites), [sites]);
  const visible = useMemo(
    () => filterSites(sites, view, query),
    [sites, view, query]
  );
  const groups = useMemo(() => groupBySuburb(visible), [visible]);
  const showGroups =
    !small && new Set(sites.map((s) => s.address.suburb)).size > 1;

  const chosen = visible.find((s) => s.id === state.site) ?? null;
  const selected = chosen ?? (wide ? (visible[0] ?? null) : null);

  // A chosen site that drops out of the result is forgotten, so clearing the
  // search later does not jump the panel back to it.
  // (Adjusting state during render, as React recommends over an effect.)
  if (state.site !== null && chosen === null) {
    setState((prev) => ({ ...prev, site: null }));
  }

  // Keep the address bar in step, so a view can be bookmarked and shared.
  useEffect(() => {
    const search = sitesUrlSearch(state);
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
      setState(parseSitesUrl(new URLSearchParams(window.location.search)));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // After "Back to sites", return focus to the site's row.
  const returnFocusTo = useRef<number | null>(null);
  useEffect(() => {
    const id = returnFocusTo.current;
    if (id === null || state.site !== null) return;
    returnFocusTo.current = null;
    const link = listRef.current?.querySelector<HTMLElement>(
      `a[href="?site=${id}"]`
    );
    link?.scrollIntoView?.({ block: 'center' });
    link?.focus({ preventScroll: true });
  });

  // Mark the suburb whose group is at the top of the list as current.
  useEffect(() => {
    if (!showGroups) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const headings =
        listRef.current?.querySelectorAll<HTMLElement>('[data-suburb]');
      let current: string | null = headings?.[0]?.dataset.suburb ?? null;
      for (const h of headings ?? []) {
        if (h.getBoundingClientRect().top <= 140)
          current = h.dataset.suburb ?? current;
      }
      setCurrentSuburb(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [showGroups, groups]);

  const update = useCallback((next: Partial<SitesUrlState>) => {
    setExported(null);
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const jumpTo = useCallback((suburb: string) => {
    const heading = document.getElementById(suburbAnchor(suburb));
    const reduce = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    heading?.scrollIntoView?.({
      behavior: reduce ? 'auto' : 'smooth',
      block: 'start',
    });
    heading?.focus({ preventScroll: true });
  }, []);

  const selectSite = (id: number) => {
    // On a narrow screen the panel replaces the list, so it gets its own
    // history entry for the Back button to close.
    if (wide === false) {
      window.history.pushState(
        null,
        '',
        `${window.location.pathname}${sitesUrlSearch({ ...state, site: id })}`
      );
    }
    update({ site: id });
  };

  const closePanel = () => {
    returnFocusTo.current = state.site;
    update({ site: null });
  };

  const sitesWord = (n: number) => `${n} ${n === 1 ? 'site' : 'sites'}`;
  const filtered = view !== 'all' || query.trim() !== '';
  const sentence = filtered
    ? `Showing ${visible.length} of ${sitesWord(sites.length)}`
    : counts.incomplete
      ? `${sitesWord(sites.length)}, ${counts.incomplete} with a check missing`
      : counts['no-data']
        ? `${sitesWord(sites.length)}, ${counts['no-data']} with no compliance data`
        : `${sitesWord(sites.length)}, all complete`;

  const onExport = () => {
    downloadCsv(visible);
    setExported(visible.length);
  };

  // Below 1024px a chosen site's panel replaces the list.
  const panelOnly = wide === false && chosen !== null;

  return (
    <div>
      <PageHead>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {sentence}
          {filtered && (
            <button
              type="button"
              onClick={() => update({ view: 'all', q: '' })}
              className="ml-3 rounded-sm font-medium text-primary hover:underline"
            >
              Clear filters
            </button>
          )}
        </p>
        <ul
          aria-label="Legend"
          className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground lg:ml-auto"
        >
          <li className="flex items-center gap-2">
            <StatusMark status="met" label="" /> Met
          </li>
          <li className="flex items-center gap-2">
            <StatusMark status="missing" label="" /> Missing or out of date
          </li>
          <li className="flex items-center gap-2">
            <StatusMark status={null} label="" /> No data
          </li>
        </ul>
      </PageHead>

      {!small && !panelOnly && (
        <CheckTotals
          missing={missing}
          withData={withData(sites)}
          active={activeCheck(view)}
          onToggle={(key) =>
            update({
              view: view === missingView(key) ? 'all' : missingView(key),
            })
          }
        />
      )}

      {!panelOnly && (
        <div className="z-10 md:sticky md:top-0 -mx-4 flex flex-wrap items-center gap-3 bg-background px-4 py-3 md:-mx-6 md:px-6 xl:-mx-8 xl:px-8">
          {!small && (
            <>
              <SearchField value={state.q} onChange={(q) => update({ q })} />
              <StateChips
                view={view}
                counts={counts}
                onChange={(v) => update({ view: v })}
              />
            </>
          )}
          <div className="flex w-full items-center gap-3 md:ml-auto md:w-auto">
            <p
              aria-live="polite"
              className="text-sm text-muted-foreground empty:sr-only"
            >
              {exported !== null &&
                `Exported ${exported} ${exported === 1 ? 'site' : 'sites'}.`}
            </p>
            <ExportButton
              count={visible.length}
              onExport={onExport}
              className="w-full md:w-auto"
            />
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <NoResults
          query={state.q.trim()}
          onClearSearch={() => update({ q: '' })}
          onShowAll={() => update({ view: 'all', q: '' })}
        />
      ) : panelOnly && chosen ? (
        <SitePanel site={chosen} onBack={closePanel} />
      ) : (
        <div className={`sites-layout pb-12${showGroups ? '' : ' no-index'}`}>
          {showGroups && (
            <div className="hidden self-start xl:sticky xl:top-20 xl:block">
              <SuburbIndex
                groups={groups}
                current={currentSuburb}
                onJump={jumpTo}
              />
            </div>
          )}
          <div ref={listRef} className="min-w-0">
            {showGroups && (
              <div className="mb-3 xl:hidden">
                <SuburbSelect groups={groups} onJump={jumpTo} />
              </div>
            )}
            <SiteList
              groups={groups}
              showGroups={showGroups}
              selectedId={selected?.id ?? null}
              onSelect={selectSite}
            />
          </div>
          {wide && selected && (
            <div className="self-start lg:sticky lg:top-20">
              <SitePanel site={selected} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
