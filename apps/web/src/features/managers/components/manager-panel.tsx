'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import type { Manager } from '@/lib/data/types';
import { formatDate } from '@/features/site/format';
import { fullName, permissionLabels } from '../logic';
import type { SiteName } from '../store';
import { LoginBadge } from './login-badge';
import { ConfirmDialog } from '@/components/confirm-dialog';

const SHOWN = 8;

const SUBHEAD =
  'mt-5 mb-1.5 font-display text-key text-muted-foreground uppercase';

/** The first few items, with a button for the rest. */
function ShortList({
  label,
  noun,
  items,
}: {
  label: string;
  noun: string;
  items: { key: string | number; content: ReactNode }[];
}) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul aria-label={label} className="space-y-1 text-sm">
        {(all ? items : items.slice(0, SHOWN)).map((item) => (
          <li key={item.key}>{item.content}</li>
        ))}
      </ul>
      {items.length > SHOWN && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((v) => !v)}
          className="mt-1 h-11 rounded-sm text-sm font-medium text-primary hover:underline md:h-8"
        >
          {all ? `Show fewer ${noun}` : `Show all ${items.length} ${noun}`}
        </button>
      )}
    </>
  );
}

type ManagerPanelProps = {
  manager: Manager;
  sites: SiteName[];
  onRemove: () => void;
  onRestore: () => void;
  /** Below 1024px, where the panel replaces the list. */
  onBack?: () => void;
  /** From 1024px, where the panel sits beside the list. */
  onClose?: () => void;
};

export function ManagerPanel({
  manager,
  sites,
  onRemove,
  onRestore,
  onBack,
  onClose,
}: ManagerPanelProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const replacesList = onBack !== undefined;
  useEffect(() => {
    if (replacesList) heading.current?.focus();
  }, [replacesList, manager.id]);

  const names = new Map(sites.map((s) => [s.id, s.name]));
  const managed = manager.siteIds
    .map((id) => ({ id, name: names.get(id) ?? `Site ${id}` }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en-AU'));
  const permissions = permissionLabels(manager.permissions);
  const name = fullName(manager);

  return (
    <section
      aria-label="Manager details"
      className="relative rounded-lg border border-border bg-surface px-6 pt-5 pb-6"
    >
      {onClose && (
        <button
          type="button"
          aria-label="Close manager details"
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
          Back to managers
        </button>
      )}
      <h2
        ref={heading}
        data-panel-heading
        tabIndex={-1}
        className="pr-10 font-display text-headline font-semibold focus:outline-none"
      >
        {name}
      </h2>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">
          {manager.username}
        </span>
        {manager.removedOn ? (
          <span className="text-sm text-muted-foreground">
            Removed {formatDate(manager.removedOn)}
          </span>
        ) : (
          <LoginBadge on={manager.loginEnabled} />
        )}
      </div>
      <dl className="mt-4 grid grid-label-value gap-x-6 gap-y-1.5 text-sm">
        <dt className="text-muted-foreground">Email</dt>
        <dd className="min-w-0 break-all">
          <a
            href={`mailto:${manager.email}`}
            className="text-primary hover:underline"
          >
            {manager.email}
          </a>
        </dd>
        <dt className="text-muted-foreground">Phone</dt>
        <dd>
          {manager.phone ? (
            <a
              href={`tel:${manager.phone.replace(/\s/g, '')}`}
              className="text-primary hover:underline"
            >
              {manager.phone}
            </a>
          ) : (
            <span className="text-muted-foreground">No number</span>
          )}
        </dd>
      </dl>

      <h3 className={SUBHEAD}>
        Sites · <span className="tabular-nums">{managed.length}</span>
      </h3>
      {managed.length ? (
        <ShortList
          label="Sites"
          noun="sites"
          items={managed.map((s) => ({
            key: s.id,
            content: (
              <Link
                href={`/sites/${s.id}`}
                className="text-primary hover:underline"
              >
                {s.name}
              </Link>
            ),
          }))}
        />
      ) : (
        <p className="text-sm text-muted-foreground">No sites.</p>
      )}

      <h3 className={SUBHEAD}>
        Permissions · <span className="tabular-nums">{permissions.length}</span>
      </h3>
      {permissions.length ? (
        <ShortList
          label="Permissions"
          noun="permissions"
          items={permissions.map((name) => ({ key: name, content: name }))}
        />
      ) : (
        <p className="text-sm text-muted-foreground">No permissions.</p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {manager.removedOn ? (
          <button
            type="button"
            onClick={onRestore}
            className="inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
          >
            Restore
          </button>
        ) : (
          <>
            <Link
              href={`/managers/${manager.id}/edit`}
              className="inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
            >
              Edit
            </Link>
            <ConfirmDialog
              trigger="Remove"
              title={`Remove ${name}?`}
              description="Their login is turned off and they move to Removed. You can restore them."
              action="Remove manager"
              onConfirm={onRemove}
            />
          </>
        )}
      </div>
    </section>
  );
}
