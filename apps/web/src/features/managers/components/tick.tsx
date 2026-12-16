'use client';

import { useId } from 'react';
import { Checkbox } from '@/components/ui/checkbox';

/** A checkbox named by its visible text. Base UI's checkbox is a span with
 * role="checkbox", so the name is tied with aria-labelledby. */
export function Tick({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  /** A line under the name, saying what the tick means. */
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm md:min-h-8">
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => onChange(value === true)}
        aria-labelledby={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      <span>
        <span id={id} className={hint ? 'font-medium' : undefined}>
          {label}
        </span>
        {hint && (
          <span id={`${id}-hint`} className="block text-muted-foreground">
            {hint}
          </span>
        )}
      </span>
    </label>
  );
}
