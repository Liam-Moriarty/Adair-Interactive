'use client';

// The parts of a list on a site that can be added to, changed and removed
// from: wardens, tenants.

import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { EllipsisVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmContent } from '@/components/confirm-dialog';
import { AlertDialog } from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';

/** The button that opened something, for focus to go back to. */
export type Opener = HTMLElement | null;

/**
 * What is open over the list: the panel to add or edit an item, or the
 * question before removing one. Draft is what the panel's form starts with.
 */
export function useListEditor<Item, Draft>() {
  const [notice, setNotice] = useState('');
  const [panel, setPanel] = useState<{
    /** Null when adding. */
    item: Item | null;
    start: Draft;
  } | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [removing, setRemoving] = useState<Item | null>(null);
  const [asking, setAsking] = useState(false);
  const dirty = useRef(false);
  const status = useRef<HTMLParagraphElement>(null);
  // Where focus goes when the panel or question closes: the button that
  // opened it, or the line that says what changed, since the row may be gone.
  const returnTo = useRef<HTMLElement | null>(null);

  return {
    notice,
    status,
    returnTo,
    panel,
    panelOpen,
    removing,
    asking,
    setAsking,
    openPanel: (item: Item | null, start: Draft, opener: Opener) => {
      returnTo.current = opener;
      dirty.current = false;
      setNotice('');
      setPanel({ item, start });
      setPanelOpen(true);
    },
    /** Something was typed or chosen, so closing would lose it. */
    markDirty: () => {
      dirty.current = true;
    },
    closePanel: () => {
      if (
        dirty.current &&
        !window.confirm('Leave without saving your changes?')
      )
        return;
      setPanelOpen(false);
    },
    askToRemove: (item: Item, opener: Opener) => {
      returnTo.current = opener;
      setNotice('');
      setRemoving(item);
      setAsking(true);
    },
    /** The list has changed: say so, and close whatever was open. */
    done: (words: string) => {
      returnTo.current = status.current;
      setNotice(words);
      setPanelOpen(false);
      setAsking(false);
    },
  };
}

/** Says what has just changed. */
export function ListStatus({
  ref,
  children,
}: {
  ref: RefObject<HTMLParagraphElement | null>;
  children: string;
}) {
  return (
    <p
      ref={ref}
      role="status"
      tabIndex={-1}
      className="text-sm font-medium wrap-break-word text-positive focus:outline-none"
    >
      {children}
    </p>
  );
}

export function AddButton({
  children,
  onClick,
}: {
  children: string;
  onClick: (opener: Opener) => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => onClick(e.currentTarget)}
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
    >
      <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
      {children}
    </button>
  );
}

export function EditPanel({
  title,
  open,
  onClose,
  returnTo,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  returnTo: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <SheetContent
        finalFocus={returnTo}
        className="gap-3 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetTitle className="px-5 pt-5 pr-14 font-display text-headline font-semibold wrap-break-word">
          {title}
        </SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function RemoveQuestion({
  open,
  onOpenChange,
  returnTo,
  ...question
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnTo: RefObject<HTMLElement | null>;
  title: string;
  description: string;
  action: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <ConfirmContent {...question} finalFocus={returnTo} />
    </AlertDialog>
  );
}

const ITEM = 'min-h-11 gap-3 px-3 md:min-h-10';

/** The ⋮ menu at the end of a row. */
export function RowMenu({
  name,
  onEdit,
  onRemove,
}: {
  name: string;
  onEdit: (opener: Opener) => void;
  onRemove: (opener: Opener) => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        ref={button}
        aria-label={`Actions for ${name}`}
        className="-my-2 -ml-3 flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground lg:ml-0 lg:size-9"
      >
        <EllipsisVertical
          className="size-5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem
          className={ITEM}
          onClick={() => onEdit(button.current)}
        >
          <Pencil strokeWidth={1.75} aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          className={ITEM}
          onClick={() => onRemove(button.current)}
        >
          <Trash2 strokeWidth={1.75} aria-hidden="true" />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Stands in for a detail nobody has filled in. */
export const None = ({ children = 'Not given' }: { children?: string }) => (
  <span className="text-muted-foreground">{children}</span>
);
