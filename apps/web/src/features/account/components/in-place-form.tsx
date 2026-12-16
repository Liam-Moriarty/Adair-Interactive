import { useEffect, useRef, useState } from 'react';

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
