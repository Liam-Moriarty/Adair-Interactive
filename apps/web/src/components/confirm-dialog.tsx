'use client';

import type { RefObject } from 'react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const BUTTON =
  'inline-flex h-11 items-center rounded-md px-4 text-sm font-medium md:h-10';

type Question = {
  title: string;
  /** What happens, and how to undo it. */
  description: string;
  /** The button that does it, named for what it does. */
  action: string;
  onConfirm: () => void;
};

/** The question itself, for an AlertDialog opened from somewhere else, such as
 * a menu. finalFocus is where focus goes when it closes. */
export function ConfirmContent({
  title,
  description,
  action,
  onConfirm,
  finalFocus,
}: Question & { finalFocus?: RefObject<HTMLElement | null> }) {
  return (
    <AlertDialogContent finalFocus={finalFocus}>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel className="h-11 md:h-10">Cancel</AlertDialogCancel>
        <button
          type="button"
          onClick={onConfirm}
          className={`${BUTTON} bg-destructive text-primary-foreground hover:bg-destructive/90`}
        >
          {action}
        </button>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}

/** A button that asks before taking something away. Focus stays in the dialog
 * while it is open and goes back to the button when it closes. */
export function ConfirmDialog({
  trigger,
  ...question
}: Question & {
  /** The button that opens it, in a word. */
  trigger: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        className={`${BUTTON} border border-input bg-surface text-attention-ink hover:bg-muted`}
      >
        {trigger}
      </AlertDialogTrigger>
      <ConfirmContent {...question} />
    </AlertDialog>
  );
}
