'use client';

import {
  PERMISSION_AREAS,
  PERMISSIONS,
  PRESET_LABELS,
  PRESETS,
  type PermissionKey,
  type PresetKey,
} from '@/lib/data/permissions';
import { toggle } from '../logic';
import { Tick } from './tick';

export function PermissionGrid({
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
      <div className="mt-3 divide-y divide-border rounded-md border border-border">
        {PERMISSION_AREAS.map((area) => (
          <fieldset key={area} className="px-4 py-2">
            {/* A legend can't sit in a grid, so it names the group for screen
                readers and a plain label lines up beside the ticks. */}
            <legend className="sr-only">{area}</legend>
            <div className="grid gap-x-6 md:grid-permission md:items-center">
              <span
                aria-hidden="true"
                className="pt-2 text-sm font-medium md:pt-0"
              >
                {area}
              </span>
              <div className="flex flex-wrap gap-x-6">
                {PERMISSIONS.filter((p) => p.area === area).map((p) => (
                  <Tick
                    key={p.key}
                    label={p.label}
                    checked={ticked.has(p.key)}
                    onChange={(on) => onChange(toggle(value, p.key, on))}
                  />
                ))}
              </div>
            </div>
          </fieldset>
        ))}
      </div>
    </fieldset>
  );
}
