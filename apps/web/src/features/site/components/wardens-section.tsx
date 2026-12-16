'use client';

import { useRef, useState, type RefObject } from 'react';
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
import type { Warden, WardenPosition } from '@/lib/data/site-detail';
import { StatusMark } from '@/features/sites/components/marks';
import { useSiteEdits } from '../edits';
import { formatDate } from '../format';
import {
  byTenancy,
  draftFromWarden,
  emptyWardenDraft,
  missingRoles,
  teamOf,
  wardenFromDraft,
  type WardenDraft,
} from '../wardens';
import { EmailLink, PhoneLink } from './contact-links';
import { Empty, Section, Table } from './section';
import { WardenForm, type Tenancy } from './warden-form';

const ITEM = 'min-h-11 gap-3 px-3 md:min-h-10';

const None = ({ children = 'Not given' }: { children?: string }) => (
  <span className="text-muted-foreground">{children}</span>
);

/** Who is being added (null) or edited, and what the form starts with. */
type Panel = { warden: Warden | null; start: WardenDraft };

export function WardensSection({
  siteId,
  initial,
  tenancies,
}: {
  siteId: number;
  initial: Warden[];
  tenancies: Tenancy[];
}) {
  const { edits, setWardens } = useSiteEdits();
  const wardens = edits[siteId]?.wardens ?? initial;
  const [notice, setNotice] = useState('');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [removing, setRemoving] = useState<Warden | null>(null);
  const [asking, setAsking] = useState(false);
  const dirty = useRef(false);
  const status = useRef<HTMLParagraphElement>(null);
  // Where focus goes when the panel or question closes: the button that
  // opened it, or the line that says what changed, since the row may be gone.
  const returnTo = useRef<HTMLElement | null>(null);

  const openPanel = (next: Panel, opener: HTMLElement | null) => {
    returnTo.current = opener;
    dirty.current = false;
    setNotice('');
    setPanel(next);
    setPanelOpen(true);
  };
  const add = (position: WardenPosition | '', opener: HTMLElement) =>
    openPanel(
      { warden: null, start: { ...emptyWardenDraft(), position } },
      opener
    );

  const closePanel = () => {
    if (dirty.current && !window.confirm('Leave without saving your changes?'))
      return;
    setPanelOpen(false);
  };

  const changed = (next: Warden[], words: string) => {
    setWardens(siteId, next);
    setNotice(words);
    returnTo.current = status.current;
  };

  const save = (draft: WardenDraft) => {
    const old = panel?.warden;
    const id = old?.id ?? Math.max(0, ...wardens.map((w) => w.id)) + 1;
    const saved = wardenFromDraft(draft, id);
    changed(
      old ? wardens.map((w) => (w.id === id ? saved : w)) : [...wardens, saved],
      old ? `${saved.name} saved.` : `${saved.name} added.`
    );
    setPanelOpen(false);
  };

  const list = (rows: Warden[], placed: boolean) => (
    <WardenTable
      wardens={rows}
      placed={placed}
      onEdit={(warden, opener) =>
        openPanel({ warden, start: draftFromWarden(warden) }, opener)
      }
      onRemove={(warden, opener) => {
        returnTo.current = opener;
        setNotice('');
        setRemoving(warden);
        setAsking(true);
      }}
    />
  );

  const team = teamOf(wardens);
  const groups = byTenancy(wardens);

  return (
    <Section
      title="Wardens"
      action={
        <button
          type="button"
          onClick={(e) => add('', e.currentTarget)}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
        >
          <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Add warden
        </button>
      }
    >
      <p
        ref={status}
        role="status"
        tabIndex={-1}
        className="text-sm font-medium wrap-break-word text-positive focus:outline-none"
      >
        {notice}
      </p>

      <h3 className="mt-2 mb-1 font-medium">Emergency Management Team</h3>
      {missingRoles(wardens).map((role) => (
        <div
          key={role}
          className="flex flex-wrap items-center gap-x-3 text-sm text-attention-ink"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <StatusMark status="missing" label="" size={16} />
            <span>No {role}.</span>
          </span>
          <button
            type="button"
            aria-label={`Add a ${role}`}
            onClick={(e) => add(role, e.currentTarget)}
            className="h-11 rounded-sm font-medium text-primary hover:underline md:h-8"
          >
            Add one
          </button>
        </div>
      ))}
      {team.length > 0 && list(team, false)}

      <h3 className="mt-5 mb-1 font-medium">Emergency Control Organisation</h3>
      {groups.length ? (
        groups.map(([tenancy, rows]) => (
          <div key={tenancy} className="mt-3">
            <h4 className="mb-1 text-sm text-muted-foreground">{tenancy}</h4>
            {list(rows, true)}
          </div>
        ))
      ) : (
        <Empty>No wardens recorded.</Empty>
      )}

      <Sheet
        open={panelOpen}
        onOpenChange={(open) => {
          if (!open) closePanel();
        }}
      >
        <SheetContent
          finalFocus={returnTo}
          className="gap-3 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        >
          <SheetTitle className="px-5 pt-5 pr-14 font-display text-headline font-semibold wrap-break-word">
            {panel?.warden ? `Edit ${panel.warden.name}` : 'Add a warden'}
          </SheetTitle>
          {panel && (
            <WardenForm
              start={panel.start}
              tenancies={tenancies}
              onChange={() => {
                dirty.current = true;
              }}
              onSave={save}
              onCancel={closePanel}
            />
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={asking} onOpenChange={setAsking}>
        <ConfirmContent
          title={`Remove ${removing?.name}?`}
          description={`They will no longer be listed as ${removing?.position} for this site. You can't undo this.`}
          action="Remove warden"
          finalFocus={returnTo}
          onConfirm={() => {
            if (!removing) return;
            changed(
              wardens.filter((w) => w.id !== removing.id),
              `${removing.name} removed.`
            );
            setAsking(false);
          }}
        />
      </AlertDialog>
    </Section>
  );
}

type RowAction = (warden: Warden, opener: HTMLElement | null) => void;

function WardenTable({
  wardens,
  placed,
  onEdit,
  onRemove,
}: {
  wardens: Warden[];
  /** They belong to a tenancy, so each has a level. */
  placed: boolean;
  onEdit: RowAction;
  onRemove: RowAction;
}) {
  return (
    <Table
      layout="stack"
      head={[
        'Position',
        'Name',
        ...(placed ? ['Level'] : []),
        'Phone',
        'Email',
        'Training',
        'Actions',
      ]}
      rows={wardens.map((w) => [
        w.position,
        <div key="n">
          <span className="font-medium">{w.name}</span>
          {w.location && (
            <span className="block text-muted-foreground">{w.location}</span>
          )}
        </div>,
        ...(placed ? [w.level] : []),
        w.phone ? <PhoneLink key="p" n={w.phone} /> : <None key="p" />,
        w.email ? <EmailLink key="e" e={w.email} /> : <None key="e" />,
        w.trainingLevel || w.trainedOn ? (
          <span key="t" className="whitespace-nowrap">
            {[w.trainingLevel, w.trainedOn && formatDate(w.trainedOn)]
              .filter(Boolean)
              .join(', ')}
          </span>
        ) : (
          <None key="t">Not recorded</None>
        ),
        <RowMenu key={w.id} warden={w} onEdit={onEdit} onRemove={onRemove} />,
      ])}
    />
  );
}

function RowMenu({
  warden,
  onEdit,
  onRemove,
}: {
  warden: Warden;
  onEdit: RowAction;
  onRemove: RowAction;
}) {
  const button: RefObject<HTMLButtonElement | null> = useRef(null);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        ref={button}
        aria-label={`Actions for ${warden.name}`}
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
          onClick={() => onEdit(warden, button.current)}
        >
          <Pencil strokeWidth={1.75} aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          className={ITEM}
          onClick={() => onRemove(warden, button.current)}
        >
          <Trash2 strokeWidth={1.75} aria-hidden="true" />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
