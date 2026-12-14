'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { CHECK_KEYS, type Site } from '@/lib/data/types';
import { checksMet, siteState } from '../logic';
import { CHECK_LABELS, StateBadge, StatusMark } from './marks';

export function fullAddress(site: Site): string {
  const { street, suburb, state, postcode } = site.address;
  return [street.replace(/\n/g, ', '), `${suburb} ${state} ${postcode}`.trim()]
    .filter(Boolean)
    .join(', ');
}

/** The three checks in words, used by the panel and the site page. */
export function CheckLines({ site }: { site: Site }) {
  const met = checksMet(site);
  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <StateBadge state={siteState(site)} />
        {met !== null && (
          <span className="font-display text-key text-muted-foreground uppercase">
            {met} of 3 checks met
          </span>
        )}
      </div>
      {met === null && (
        <p className="mt-3 text-sm text-muted-foreground">
          No compliance data for this site yet.
        </p>
      )}
      <ul className="mt-2">
        {CHECK_KEYS.map((key) => {
          const status = site.checks?.[key] ?? null;
          return (
            <li
              key={key}
              className="flex items-center justify-between gap-4 border-b border-border py-2.5"
            >
              <span>{CHECK_LABELS[key]}</span>
              <span
                className={
                  status === 'missing'
                    ? 'flex items-center gap-2 text-sm font-medium text-attention-ink'
                    : 'flex items-center gap-2 text-sm text-muted-foreground'
                }
              >
                <StatusMark status={status} label="" />
                {status === 'met'
                  ? 'Met'
                  : status === 'missing'
                    ? 'Missing'
                    : 'No data'}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

type SitePanelProps = {
  site: Site;
  /** Below 1024px, where the panel replaces the list. */
  onBack?: () => void;
  /** From 1024px, where the panel sits beside the list. */
  onClose?: () => void;
};

export function SitePanel({ site, onBack, onClose }: SitePanelProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Where the panel replaces the list, move focus to it so keyboard and
  // screen reader users land on what they opened.
  const replacesList = onBack !== undefined;
  useEffect(() => {
    if (replacesList) heading.current?.focus();
  }, [replacesList, site.id]);

  return (
    <section
      aria-label="Site details"
      className="relative rounded-lg border border-border bg-surface px-6 pt-5 pb-6"
    >
      {onClose && (
        <button
          type="button"
          aria-label="Close site details"
          onClick={onClose}
          className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 -ml-2 inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Back to sites
        </button>
      )}
      <p className="font-display text-key text-muted-foreground uppercase">
        Site <span className="tabular-nums">{site.id}</span>
      </p>
      <h2
        ref={heading}
        data-panel-heading
        tabIndex={-1}
        className="mt-1 font-display text-headline font-semibold focus:outline-none"
      >
        {site.name}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{fullAddress(site)}</p>

      <CheckLines site={site} />

      <h3 className="mt-5 mb-1.5 font-display text-key text-muted-foreground uppercase">
        Site managers ·{' '}
        <span className="tabular-nums">{site.managers.length}</span>
      </h3>
      {site.managers.length ? (
        <ul className="text-sm">
          {site.managers.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No managers assigned.</p>
      )}

      <Link
        href={`/sites/${site.id}`}
        className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
      >
        Open site
      </Link>
    </section>
  );
}
