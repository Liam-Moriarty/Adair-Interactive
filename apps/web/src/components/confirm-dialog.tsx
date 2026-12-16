'use client';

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

/** A button that asks before taking something away. Focus stays in the dialog
 * while it is open and goes back to the button when it closes. */
export function ConfirmDialog({
  trigger,
  title,
  description,
  action,
  onConfirm,
}: {
  /** The button that opens it, in a word. */
  trigger: string;
  title: string;
  /** What happens, and how to undo it. */
  description: string;
  action: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        className={`${BUTTON} border border-input bg-surface text-attention-ink hover:bg-muted`}
      >
        {trigger}
      </AlertDialogTrigger>
      <AlertDialogContent>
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
    </AlertDialog>
  );
}
