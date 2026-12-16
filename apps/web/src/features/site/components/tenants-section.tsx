'use client';

import type { Tenant, Warden } from '@/lib/data/site-detail';
import { useAccount } from '@/features/account/store';
import { LoginBadge } from '@/features/managers/components/login-badge';
import { useManagers } from '@/features/managers/store';
import { useSiteEdits } from '../edits';
import {
  contactName,
  draftFromTenant,
  emptyTenantDraft,
  levelsOf,
  saveTenant,
  tenantFromDraft,
  validateTenant,
  wardensOf,
  withoutTenant,
  type TenantDraft,
} from '../tenants';
import { EmailLink, PhoneLink } from './contact-links';
import {
  AddButton,
  EditPanel,
  ListStatus,
  None,
  RemoveQuestion,
  RowMenu,
  useListEditor,
} from './edit-list';
import { Empty, Section, Table } from './section';
import { TenantForm } from './tenant-form';

export function TenantsSection({
  siteId,
  initial,
  wardens: initialWardens,
  levels,
}: {
  siteId: number;
  initial: Tenant[];
  wardens: Warden[];
  /** Every level or unit in the building. */
  levels: string[];
}) {
  const { edits, editSite } = useSiteEdits();
  const { managers } = useManagers();
  const { account } = useAccount();
  const tenants = edits[siteId]?.tenants ?? initial;
  const wardens = edits[siteId]?.wardens ?? initialWardens;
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
  } = useListEditor<Tenant, TenantDraft>();
  const old = panel?.item ?? null;

  const validate = (draft: TenantDraft) =>
    validateTenant(draft, {
      old,
      tenants,
      wardens,
      usernames: [
        account.username,
        ...managers.map((m) => m.username),
        ...tenants
          .filter((t) => t.id !== old?.id)
          .flatMap((t) => t.username ?? []),
      ],
    });

  const save = (draft: TenantDraft) => {
    const id = old?.id ?? Math.max(0, ...tenants.map((t) => t.id)) + 1;
    const saved = tenantFromDraft(draft, id);
    editSite(siteId, saveTenant({ tenants, wardens }, saved));
    done(old ? `${saved.name} saved.` : `${saved.name} added.`);
  };

  const going = removing ? wardensOf(wardens, removing).length : 0;

  return (
    <Section
      title="Tenants"
      sample
      action={
        <AddButton
          onClick={(opener) => openPanel(null, emptyTenantDraft(), opener)}
        >
          Add tenant
        </AddButton>
      }
    >
      <ListStatus ref={status}>{notice}</ListStatus>
      {tenants.length ? (
        <Table
          layout="stack"
          head={[
            'Business',
            'Level or unit',
            'Contact',
            'Phone',
            'Email',
            'Login',
            'Actions',
          ]}
          rows={tenants.map((t) => [
            <span key="n" className="font-medium">
              {t.name}
            </span>,
            levelsOf(t).join(', '),
            <div key="c">
              {contactName(t)}
              {t.otherContacts.map((c, i) => (
                <span key={i} className="block text-muted-foreground">
                  {[c.name, c.phone ?? c.email].filter(Boolean).join(', ')}
                </span>
              ))}
            </div>,
            t.phone ? <PhoneLink key="p" n={t.phone} /> : <None key="p" />,
            <EmailLink key="e" e={t.email} />,
            <LoginBadge key="l" on={t.username !== null} />,
            <RowMenu
              key={t.id}
              name={t.name}
              onEdit={(opener) => openPanel(t, draftFromTenant(t), opener)}
              onRemove={(opener) => askToRemove(t, opener)}
            />,
          ])}
        />
      ) : (
        <Empty>No tenants recorded.</Empty>
      )}

      <EditPanel
        title={old ? `Edit ${old.name}` : 'Add a tenant'}
        open={panelOpen}
        onClose={closePanel}
        returnTo={returnTo}
      >
        {panel && (
          <TenantForm
            start={panel.start}
            levels={levels}
            hasPassword={old !== null && old.username !== null}
            validate={validate}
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
        description={[
          going > 0 &&
            `Its ${going} ${going === 1 ? 'warden' : 'wardens'} will be removed too.`,
          removing?.username && 'They will no longer be able to sign in.',
          "You can't undo this.",
        ]
          .filter(Boolean)
          .join(' ')}
        action="Remove tenant"
        onConfirm={() => {
          if (!removing) return;
          editSite(siteId, withoutTenant({ tenants, wardens }, removing));
          done(
            going > 0
              ? `${removing.name} and its ${going} ${going === 1 ? 'warden' : 'wardens'} removed.`
              : `${removing.name} removed.`
          );
        }}
      />
    </Section>
  );
}
