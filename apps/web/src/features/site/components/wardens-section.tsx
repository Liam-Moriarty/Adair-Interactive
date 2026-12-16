'use client';

import type { Tenant, Warden, WardenPosition } from '@/lib/data/site-detail';
import { StatusMark } from '@/features/sites/components/marks';
import { useSiteEdits } from '../edits';
import { formatDate } from '../format';
import { levelsOf } from '../tenants';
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
import {
  AddButton,
  EditPanel,
  ListStatus,
  None,
  RemoveQuestion,
  RowMenu,
  useListEditor,
  type Opener,
} from './edit-list';
import { Empty, Section, Table } from './section';
import { WardenForm } from './warden-form';

export function WardensSection({
  siteId,
  initial,
  tenants,
}: {
  siteId: number;
  initial: Warden[];
  tenants: Tenant[];
}) {
  const { edits, editSite } = useSiteEdits();
  const wardens = edits[siteId]?.wardens ?? initial;
  const tenancies = (edits[siteId]?.tenants ?? tenants).map((t) => ({
    name: t.name,
    levels: levelsOf(t),
  }));
  const {
    notice,
    status,
    returnTo,
    panel,
    panelOpen,
    removing,
    asking,
    setAsking,
    openPanel,
    markDirty,
    closePanel,
    askToRemove,
    done,
  } = useListEditor<Warden, WardenDraft>();

  const add = (position: WardenPosition | '', opener: Opener) =>
    openPanel(null, { ...emptyWardenDraft(), position }, opener);

  const save = (draft: WardenDraft) => {
    const old = panel?.item;
    const id = old?.id ?? Math.max(0, ...wardens.map((w) => w.id)) + 1;
    const saved = wardenFromDraft(draft, id);
    editSite(siteId, {
      wardens: old
        ? wardens.map((w) => (w.id === id ? saved : w))
        : [...wardens, saved],
    });
    done(old ? `${saved.name} saved.` : `${saved.name} added.`);
  };

  const list = (rows: Warden[], placed: boolean) => (
    <WardenTable
      wardens={rows}
      placed={placed}
      onEdit={(w, opener) => openPanel(w, draftFromWarden(w), opener)}
      onRemove={askToRemove}
    />
  );

  const team = teamOf(wardens);
  const groups = byTenancy(wardens);

  return (
    <Section
      title="Wardens"
      sample
      action={
        <AddButton onClick={(opener) => add('', opener)}>Add warden</AddButton>
      }
    >
      <ListStatus ref={status}>{notice}</ListStatus>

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

      <EditPanel
        title={panel?.item ? `Edit ${panel.item.name}` : 'Add a warden'}
        open={panelOpen}
        onClose={closePanel}
        returnTo={returnTo}
      >
        {panel && (
          <WardenForm
            start={panel.start}
            tenancies={tenancies}
            onChange={markDirty}
            onSave={save}
            onCancel={closePanel}
          />
        )}
      </EditPanel>

      <RemoveQuestion
        open={asking}
        onOpenChange={setAsking}
        returnTo={returnTo}
        title={`Remove ${removing?.name}?`}
        description={`They will no longer be listed as ${removing?.position} for this site. You can't undo this.`}
        action="Remove warden"
        onConfirm={() => {
          if (!removing) return;
          editSite(siteId, {
            wardens: wardens.filter((w) => w.id !== removing.id),
          });
          done(`${removing.name} removed.`);
        }}
      />
    </Section>
  );
}

function WardenTable({
  wardens,
  placed,
  onEdit,
  onRemove,
}: {
  wardens: Warden[];
  /** They belong to a tenancy, so each has a level. */
  placed: boolean;
  onEdit: (warden: Warden, opener: Opener) => void;
  onRemove: (warden: Warden, opener: Opener) => void;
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
        <RowMenu
          key={w.id}
          name={w.name}
          onEdit={(opener) => onEdit(w, opener)}
          onRemove={(opener) => onRemove(w, opener)}
        />,
      ])}
    />
  );
}
