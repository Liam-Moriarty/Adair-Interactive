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

/** Asks before a soft delete. Focus stays in the dialog while it is open and
 * goes back to Remove when it closes. */
export function RemoveDialog({
  name,
  onRemove,
}: {
  name: string;
  onRemove: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        className={`${BUTTON} border border-input bg-surface text-attention-ink hover:bg-muted`}
      >
        Remove
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Their login is turned off and they move to Removed. You can restore
            them.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 md:h-10">Cancel</AlertDialogCancel>
          <button
            type="button"
            onClick={onRemove}
            className={`${BUTTON} bg-destructive text-primary-foreground hover:bg-destructive/90`}
          >
            Remove manager
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
