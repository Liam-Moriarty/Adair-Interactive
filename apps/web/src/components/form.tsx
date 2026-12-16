'use client';

import { useEffect, useRef } from 'react';

export const OUTLINE =
  'inline-flex h-11 items-center rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10';

/** For a short form: starts in its first field, and after each failed save
 * moves to the first field that needs fixing, or a problem marked
 * data-invalid that belongs to no one field. */
export function useFormFocus(failedSaves: number) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current
      ?.querySelector<HTMLElement>(
        failedSaves
          ? '[aria-invalid="true"], [data-invalid]'
          : ':is(input, select):not([hidden])'
      )
      ?.focus();
  }, [failedSaves]);
  return form;
}

export function FormButtons({
  save,
  onCancel,
}: {
  save: string;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="submit"
        className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
      >
        {save}
      </button>
      <button type="button" onClick={onCancel} className={OUTLINE}>
        Cancel
      </button>
    </div>
  );
}
