import { useEffect, useRef, useState } from 'react';

export const OUTLINE =
  'inline-flex h-11 items-center rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10';

/** Whether a form is open in place of what it changes. When it closes, focus
 * goes back to the button that opened it. */
export function useInPlaceForm() {
  const [editing, setEditing] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (wasEditing.current && !editing) opener.current?.focus();
    wasEditing.current = editing;
  }, [editing]);
  return { editing, setEditing, opener };
}

/** Starts a form in its first field, and after each failed save moves to the
 * first field that needs fixing. */
export function useFormFocus(failedSaves: number) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current
      ?.querySelector<HTMLElement>(
        failedSaves ? '[aria-invalid="true"]' : 'input:not([hidden])'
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
