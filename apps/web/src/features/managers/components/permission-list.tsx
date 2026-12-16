'use client';

import { memo } from 'react';
import {
  PERMISSIONS,
  PRESET_LABELS,
  PRESETS,
  type PermissionKey,
  type PresetKey,
} from '@/lib/data/permissions';
import { toggle } from '../logic';
import { Tick } from './tick';

/** The current portal's permission list: its names, its order, two columns
 * read across (one on phones). The owners asked to keep it (16 Dec 2026).
 * Drawn again only when its own values change, like SitePicker. */
export const PermissionList = memo(function PermissionList({
  id,
  value,
  onChange,
  error,
  errorId,
}: {
  /** Where the error list links to; the fieldset is named by its legend. */
  id: string;
  value: PermissionKey[];
  onChange: (keys: PermissionKey[]) => void;
  error?: string;
  errorId: string;
}) {
  const ticked = new Set(value);
  return (
    <fieldset
      id={id}
      tabIndex={-1}
      className="focus:outline-none"
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
    >
      <legend className="font-display text-headline font-semibold">
        Permissions <span aria-hidden="true">*</span>
      </legend>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Start from</span>
        {(Object.keys(PRESETS) as PresetKey[]).map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange([...PRESETS[preset]])}
            className="h-11 rounded-md border border-input bg-surface px-3 text-sm font-medium hover:bg-muted md:h-9"
          >
            {PRESET_LABELS[preset]}
          </button>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="mt-3 grid gap-x-6 md:grid-cols-2">
        {PERMISSIONS.map((p) => (
          <Tick
            key={p.key}
            label={p.label}
            checked={ticked.has(p.key)}
            onChange={(on) => onChange(toggle(value, p.key, on))}
          />
        ))}
      </div>
    </fieldset>
  );
});
