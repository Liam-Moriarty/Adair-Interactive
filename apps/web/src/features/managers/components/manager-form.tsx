'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { ArrowLeft } from 'lucide-react';
import { PageBar } from '@/features/portal/page-bar';
import { Switch } from '@/components/ui/switch';
import {
  draftFrom,
  emptyDraft,
  fullName,
  managerFromDraft,
  MIN_PASSWORD,
  validateManager,
  type DraftErrors,
  type ManagerDraft,
} from '../logic';
import { useManagers } from '../store';
import { PermissionList } from './permission-list';
import { SitePicker } from './site-picker';

type TextField = 'firstName' | 'lastName' | 'email' | 'phone' | 'username';

const FIELD_ORDER: Array<keyof ManagerDraft> = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'username',
  'password',
  'siteIds',
  'permissions',
];

const INPUT =
  'h-11 w-full rounded-md border border-input bg-surface px-3 text-base text-foreground aria-invalid:border-destructive md:h-10';

const BACK =
  '-ml-2 inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted md:h-10';

function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: (describedBy: string | undefined) => ReactNode;
}) {
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') ||
    undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children(describedBy)}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/** Add a manager (no editId) or edit one. Works on the session's sample data;
 * the password is checked and then dropped, never stored. */
export function ManagerForm({ editId }: { editId?: number }) {
  const { managers, sites, add, update, clearNotice } = useManagers();
  // A message from an earlier change would be stale once the owner comes back
  // from this form without saving.
  useEffect(() => clearNotice(), [clearNotice]);
  const router = useRouter();
  const existing =
    editId === undefined
      ? null
      : (managers.find((m) => m.id === editId && m.removedOn === null) ?? null);

  if (editId !== undefined && existing === null) {
    return (
      <>
        <PageBar title="Manager not found" />
        <div className="pt-6 pb-12">
          <p className="mt-2 text-muted-foreground">
            There is no manager with that ID, or they have been removed.
          </p>
          <Link href="/managers" className={`${BACK} mt-4`}>
            Back to managers
          </Link>
        </div>
      </>
    );
  }
  return (
    <FormBody
      key={existing?.id ?? 'new'}
      existing={existing}
      onSave={(draft) => {
        if (existing) {
          update({
            ...managerFromDraft(draft, existing.id),
            removedOn: existing.removedOn,
          });
          router.push(`/managers?manager=${existing.id}`);
        } else {
          const created = add(managerFromDraft(draft, 0));
          router.push(`/managers?manager=${created.id}`);
        }
      }}
      onLeave={() =>
        router.push(existing ? `/managers?manager=${existing.id}` : '/managers')
      }
      validate={(draft) =>
        validateManager(
          draft,
          managers,
          existing ? 'edit' : 'add',
          existing?.id ?? null
        )
      }
      sites={sites}
    />
  );
}

function FormBody({
  existing,
  onSave,
  onLeave,
  validate,
  sites,
}: {
  existing: ReturnType<typeof useManagers>['managers'][number] | null;
  onSave: (draft: ManagerDraft) => void;
  onLeave: () => void;
  validate: (draft: ManagerDraft) => DraftErrors;
  sites: ReturnType<typeof useManagers>['sites'];
}) {
  const id = useId();
  const [draft, setDraft] = useState<ManagerDraft>(() =>
    existing ? draftFrom(existing) : emptyDraft()
  );
  const [start] = useState(() => JSON.stringify(draft));
  const [submitted, setSubmitted] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const dirty = JSON.stringify(draft) !== start;
  const errors = submitted ? validate(draft) : {};
  const errorList = FIELD_ORDER.filter((f) => errors[f]);

  // After a failed Save, move focus to the list of problems.
  useEffect(() => {
    if (submitted) summary.current?.focus();
  }, [submitted]);

  // Warn before the tab closes or reloads with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const set = <K extends keyof ManagerDraft>(key: K, value: ManagerDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  // The same functions each time, so the long lists aren't drawn again for
  // every letter typed in the fields above them.
  const setSiteIds = useCallback(
    (siteIds: ManagerDraft['siteIds']) => setDraft((d) => ({ ...d, siteIds })),
    []
  );
  const setPermissions = useCallback(
    (permissions: ManagerDraft['permissions']) =>
      setDraft((d) => ({ ...d, permissions })),
    []
  );

  const fieldId = (f: keyof ManagerDraft) => `${id}-${f}`;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(validate(draft)).length) {
      setSubmitted((n) => n + 1);
      return;
    }
    onSave(draft);
  };

  const leave = () => {
    if (dirty && !window.confirm('Leave without saving your changes?')) return;
    onLeave();
  };

  const text = (
    f: TextField,
    label: string,
    opts: { required?: boolean; type?: string; autoComplete?: string } = {}
  ) => (
    <Field
      id={fieldId(f)}
      label={label}
      required={opts.required}
      error={errors[f]}
    >
      {(describedBy) => (
        <input
          id={fieldId(f)}
          type={opts.type ?? 'text'}
          autoComplete={opts.autoComplete ?? 'off'}
          value={draft[f]}
          onChange={(e) => set(f, e.target.value)}
          aria-required={opts.required || undefined}
          aria-invalid={errors[f] ? true : undefined}
          aria-describedby={describedBy}
          className={INPUT}
        />
      )}
    </Field>
  );

  const LABELS: Record<keyof ManagerDraft, string> = {
    firstName: 'First name',
    lastName: 'Last name',
    email: 'Email',
    phone: 'Contact number',
    username: 'Username',
    password: existing ? 'Set a new password' : 'Password',
    siteIds: 'Sites to manage',
    permissions: 'Permissions',
    loginEnabled: 'Allow Login Access',
  };

  return (
    <>
      <PageBar
        back={
          <button type="button" onClick={leave} className={BACK}>
            <ArrowLeft
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Back to managers
          </button>
        }
      />
      <div className="max-w-4xl pt-6 pb-12">
        <h1 className="font-display text-display font-semibold">
          {existing ? `Edit ${fullName(existing)}` : 'Add a manager'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fields marked * are required.
        </p>

        {errorList.length > 0 && (
          <div
            ref={summary}
            tabIndex={-1}
            aria-labelledby={`${id}-summary`}
            className="mt-4 rounded-md bg-critical-soft px-4 py-3 text-sm text-destructive focus:outline-none"
          >
            <h2 id={`${id}-summary`} className="font-medium">
              Fix these before saving
            </h2>
            <ul className="mt-1 list-disc pl-5">
              {errorList.map((f) => (
                <li key={f}>
                  <a href={`#${fieldId(f)}`} className="underline">
                    {LABELS[f]}: {errors[f]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form noValidate onSubmit={onSubmit} className="mt-6 space-y-8">
          <section aria-labelledby={`${id}-details`} className="space-y-4">
            <h2
              id={`${id}-details`}
              className="font-display text-headline font-semibold"
            >
              Details
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {text('firstName', LABELS.firstName, { required: true })}
              {text('lastName', LABELS.lastName, { required: true })}
              {text('email', LABELS.email, {
                required: true,
                type: 'email',
                autoComplete: 'off',
              })}
              {text('phone', LABELS.phone, { type: 'tel' })}
              {text('username', LABELS.username, { required: true })}
              <Field
                id={fieldId('password')}
                label={LABELS.password}
                required={!existing}
                hint={
                  existing
                    ? `Leave empty to keep the current one. At least ${MIN_PASSWORD} characters.`
                    : `At least ${MIN_PASSWORD} characters.`
                }
                error={errors.password}
              >
                {(describedBy) => (
                  <input
                    id={fieldId('password')}
                    type="password"
                    autoComplete="new-password"
                    value={draft.password}
                    onChange={(e) => set('password', e.target.value)}
                    aria-required={!existing || undefined}
                    aria-invalid={errors.password ? true : undefined}
                    aria-describedby={describedBy}
                    className={INPUT}
                  />
                )}
              </Field>
            </div>
          </section>

          <SitePicker
            id={fieldId('siteIds')}
            legend={LABELS.siteIds}
            sites={sites}
            value={draft.siteIds}
            onChange={setSiteIds}
            error={errors.siteIds}
            errorId={`${fieldId('siteIds')}-error`}
          />

          <div className="space-y-2">
            <PermissionList
              id={fieldId('permissions')}
              value={draft.permissions}
              onChange={setPermissions}
              error={errors.permissions}
              errorId={`${fieldId('permissions')}-error`}
            />

            <label className="flex min-h-11 items-center gap-3 text-sm">
              <Switch
                checked={draft.loginEnabled}
                onCheckedChange={(on) => set('loginEnabled', on)}
                aria-labelledby={`${id}-login`}
              />
              <span id={`${id}-login`}>{LABELS.loginEnabled}</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border pt-6">
            <button
              type="submit"
              className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
            >
              Save
            </button>
            <button
              type="button"
              onClick={leave}
              className="inline-flex h-11 items-center rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
