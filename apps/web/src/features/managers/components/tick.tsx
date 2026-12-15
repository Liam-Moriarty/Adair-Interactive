'use client';

import { useId } from 'react';
import { Checkbox } from '@/components/ui/checkbox';

/** A checkbox named by its visible text. Base UI's checkbox is a span with
 * role="checkbox", so the name is tied with aria-labelledby. */
export function Tick({
  label,
  checked,
  onChange,
}: {
  label: string;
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
      />
      <span id={id}>{label}</span>
    </label>
  );
}
