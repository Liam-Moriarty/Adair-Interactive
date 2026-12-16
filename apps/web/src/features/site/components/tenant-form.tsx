import { useId, useRef, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { Field, INPUT } from '@/components/field';
import { FormButtons, useFormFocus } from '@/components/form';
import { Switch } from '@/components/ui/switch';
import { TENANT_USES } from '@/lib/data/site-detail';
import { MIN_PASSWORD } from '@/features/managers/logic';
import {
  emptyContact,
  emptyFloor,
  MAX_OTHER_CONTACTS,
  type ContactDraft,
  type FloorDraft,
  type TenantDraft,
  type TenantErrors,
} from '../tenants';

const LEGEND = 'text-base font-medium';
const ADD =
  'inline-flex h-11 items-center gap-2 rounded-sm text-sm font-medium text-primary hover:underline md:h-9';

const nextKey = (rows: { key: number }[]) =>
  Math.max(-1, ...rows.map((r) => r.key)) + 1;

export function TenantForm({
  start,
  levels,
  hasPassword,
  validate,
  onChange,
  onSave,
  onCancel,
}: {
  start: TenantDraft;
  /** Every level or unit in the building. */
  levels: string[];
  /** They can sign in already, so a new password is optional. */
  hasPassword: boolean;
  validate: (draft: TenantDraft) => TenantErrors;
  /** Something was typed or chosen, so closing would lose it. */
  onChange: () => void;
  onSave: (draft: TenantDraft) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(start);
  const [failedSaves, setFailedSaves] = useState(0);
  const form = useFormFocus(failedSaves);
  const addFloor = useRef<HTMLButtonElement>(null);
  const addContact = useRef<HTMLButtonElement>(null);
  // The row just added, which takes the cursor.
  const [added, setAdded] = useState('');
  const errors = failedSaves ? validate(draft) : {};

  const set = (changes: Partial<TenantDraft>) => {
    onChange();
    setDraft((d) => ({ ...d, ...changes }));
  };
  const setFloor = (key: number, changes: Partial<FloorDraft>) =>
    set({
      floors: draft.floors.map((f) =>
        f.key === key ? { ...f, ...changes } : f
      ),
    });
  const setContact = (key: number, changes: Partial<ContactDraft>) =>
    set({
      others: draft.others.map((c) =>
        c.key === key ? { ...c, ...changes } : c
      ),
    });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(validate(draft)).length) setFailedSaves((n) => n + 1);
    else onSave(draft);
  };

  const input = (
    name: string,
    label: string,
    value: string,
    onValue: (value: string) => void,
    {
      required = false,
      type = 'text',
      hint,
      autoFocus,
    }: {
      required?: boolean;
      type?: string;
      hint?: string;
      autoFocus?: boolean;
    } = {}
  ) => (
    <Field
      id={`${id}-${name}`}
      label={label}
      required={required}
      hint={hint}
      error={errors[name]}
    >
      {(describedBy) => (
        <input
          id={`${id}-${name}`}
          type={type}
          autoComplete={type === 'password' ? 'new-password' : 'off'}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onValue(e.target.value)}
          aria-required={required || undefined}
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={describedBy}
          className={INPUT}
        />
      )}
    </Field>
  );

  const select = (
    name: string,
    label: string,
    value: string,
    empty: string,
    options: readonly string[],
    onValue: (value: string) => void,
    autoFocus?: boolean
  ) => (
    <Field id={`${id}-${name}`} label={label} required error={errors[name]}>
      {(describedBy) => (
        <select
          id={`${id}-${name}`}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onValue(e.target.value)}
          aria-required
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={describedBy}
          className={INPUT}
        >
          <option value="">{empty}</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
    </Field>
  );

  const floorCount = draft.floors.length;

  return (
    <form
      ref={form}
      noValidate
      onSubmit={onSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 space-y-8 overflow-y-auto px-5 pt-1 pb-6">
        <div className="space-y-4">
          <p className="text-muted-foreground">Fields marked * are required.</p>
          {input('name', 'Business name', draft.name, (name) => set({ name }), {
            required: true,
          })}
        </div>

        <fieldset>
          <legend className={LEGEND}>Where they are</legend>
          {errors.floors && (
            <p
              data-invalid
              tabIndex={-1}
              className="mt-2 font-medium text-destructive"
            >
              {errors.floors}
            </p>
          )}
          <div className="divide-y divide-border">
            {draft.floors.map((floor, i) => (
              <div
                key={floor.key}
                role="group"
                aria-label={`Level ${i + 1} of ${floorCount}`}
                className="space-y-3 py-4"
              >
                <div className="grid grid-cols-2 items-start gap-3">
                  {select(
                    `floors.${i}.level`,
                    'Level or unit',
                    floor.level,
                    'Choose one',
                    levels,
                    (level) => setFloor(floor.key, { level }),
                    added === `floor-${floor.key}`
                  )}
                  {select(
                    `floors.${i}.use`,
                    'Used as',
                    floor.use,
                    'Choose one',
                    TENANT_USES,
                    (use) =>
                      setFloor(floor.key, { use: use as FloorDraft['use'] })
                  )}
                </div>
                {input(
                  `floors.${i}.location`,
                  'Location',
                  floor.location,
                  (location) => setFloor(floor.key, { location })
                )}
                {floorCount > 1 && (
                  <RemoveRow
                    label={`Remove level ${i + 1}`}
                    onClick={() => {
                      set({
                        floors: draft.floors.filter((f) => f.key !== floor.key),
                      });
                      addFloor.current?.focus();
                    }}
                  />
                )}
              </div>
            ))}
          </div>
          <button
            ref={addFloor}
            type="button"
            onClick={() => {
              const key = nextKey(draft.floors);
              setAdded(`floor-${key}`);
              set({ floors: [...draft.floors, emptyFloor(key)] });
            }}
            className={ADD}
          >
            <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Add another level
          </button>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className={`${LEGEND} mb-3`}>Main contact</legend>
          <div className="grid grid-cols-2 items-start gap-3">
            {input(
              'firstName',
              'First name',
              draft.firstName,
              (firstName) => set({ firstName }),
              { required: true }
            )}
            {input(
              'lastName',
              'Last name',
              draft.lastName,
              (lastName) => set({ lastName }),
              { required: true }
            )}
          </div>
          {input('email', 'Email', draft.email, (email) => set({ email }), {
            required: true,
            type: 'email',
          })}
          {input('phone', 'Phone', draft.phone, (phone) => set({ phone }), {
            type: 'tel',
          })}
        </fieldset>

        <fieldset>
          <legend className={LEGEND}>Other contacts</legend>
          <p className="mt-1 text-muted-foreground">
            Up to {MAX_OTHER_CONTACTS} more people, if you need them.
          </p>
          <div className="divide-y divide-border">
            {draft.others.map((c, i) => (
              <div
                key={c.key}
                role="group"
                aria-label={`Contact ${i + 1} of ${draft.others.length}`}
                className="space-y-3 py-4"
              >
                {input(
                  `others.${i}.name`,
                  'Full name',
                  c.name,
                  (name) => setContact(c.key, { name }),
                  { autoFocus: added === `contact-${c.key}` }
                )}
                {input(
                  `others.${i}.email`,
                  'Their email',
                  c.email,
                  (email) => setContact(c.key, { email }),
                  { type: 'email' }
                )}
                {input(
                  `others.${i}.phone`,
                  'Their phone',
                  c.phone,
                  (phone) => setContact(c.key, { phone }),
                  { type: 'tel' }
                )}
                <RemoveRow
                  label={`Remove contact ${i + 1}`}
                  onClick={() => {
                    set({
                      others: draft.others.filter((o) => o.key !== c.key),
                    });
                    addContact.current?.focus();
                  }}
                />
              </div>
            ))}
          </div>
          {draft.others.length < MAX_OTHER_CONTACTS && (
            <button
              ref={addContact}
              type="button"
              onClick={() => {
                const key = nextKey(draft.others);
                setAdded(`contact-${key}`);
                set({ others: [...draft.others, emptyContact(key)] });
              }}
              className={ADD}
            >
              <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Add a contact
            </button>
          )}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className={LEGEND}>Login</legend>
          <label className="flex min-h-11 w-fit items-center gap-3">
            <Switch
              checked={draft.canSignIn}
              onCheckedChange={(canSignIn) => set({ canSignIn })}
              aria-labelledby={`${id}-sign-in`}
            />
            <span id={`${id}-sign-in`}>Can sign in</span>
          </label>
          {draft.canSignIn && (
            <>
              {input(
                'username',
                'Username',
                draft.username,
                (username) => set({ username }),
                { required: true }
              )}
              {input(
                'password',
                hasPassword ? 'Set a new password' : 'Password',
                draft.password,
                (password) => set({ password }),
                {
                  required: !hasPassword,
                  type: 'password',
                  hint: hasPassword
                    ? `Leave empty to keep the current one. At least ${MIN_PASSWORD} characters.`
                    : `At least ${MIN_PASSWORD} characters.`,
                }
              )}
            </>
          )}
        </fieldset>
      </div>
      <div className="border-t border-border px-5 py-4">
        <FormButtons save="Save" onCancel={onCancel} />
      </div>
    </form>
  );
}

function RemoveRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 items-center gap-2 rounded-sm text-sm font-medium text-destructive hover:underline md:h-8"
    >
      <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
      {label}
    </button>
  );
}
