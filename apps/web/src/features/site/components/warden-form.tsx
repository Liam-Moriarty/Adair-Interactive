import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Field, INPUT } from '@/components/field';
import { FormButtons, useFormFocus } from '@/components/form';
import { TRAINING_LEVELS, WARDEN_POSITIONS } from '@/lib/data/site-detail';
import { todayIso } from '../format';
import { needsTenancy, validateWarden, type WardenDraft } from '../wardens';

type Tenancy = { name: string; levels: string[] };

export function WardenForm({
  start,
  tenancies,
  onChange,
  onSave,
  onCancel,
}: {
  start: WardenDraft;
  tenancies: Tenancy[];
  /** Something was typed or chosen, so closing would lose it. */
  onChange: () => void;
  onSave: (draft: WardenDraft) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const today = todayIso();
  const [draft, setDraft] = useState(start);
  const [failedSaves, setFailedSaves] = useState(0);
  const form = useFormFocus(failedSaves);
  const errors = failedSaves ? validateWarden(draft, today) : {};
  const levels = tenancies.find((t) => t.name === draft.tenancy)?.levels ?? [];

  const set = (changes: Partial<WardenDraft>) => {
    onChange();
    setDraft((d) => ({ ...d, ...changes }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(validateWarden(draft, today)).length)
      setFailedSaves((n) => n + 1);
    else onSave(draft);
  };

  const props = (name: keyof WardenDraft, required: boolean) => ({
    id: `${id}-${name}`,
    value: draft[name],
    'aria-required': required || undefined,
    'aria-invalid': errors[name] ? true : undefined,
    className: INPUT,
  });

  const input = (name: keyof WardenDraft, label: string, type: string) => (
    <Field
      id={`${id}-${name}`}
      label={label}
      required={name === 'name'}
      error={errors[name]}
    >
      {(describedBy) => (
        <input
          {...props(name, name === 'name')}
          type={type}
          max={type === 'date' ? today : undefined}
          autoComplete="off"
          aria-describedby={describedBy}
          onChange={(e) => set({ [name]: e.target.value })}
        />
      )}
    </Field>
  );

  const select = (
    name: keyof WardenDraft,
    label: string,
    required: boolean,
    empty: string,
    options: readonly string[],
    onPick = (value: string) => set({ [name]: value })
  ): ReactNode => (
    <Field
      id={`${id}-${name}`}
      label={label}
      required={required}
      error={errors[name]}
    >
      {(describedBy) => (
        <select
          {...props(name, required)}
          aria-describedby={describedBy}
          onChange={(e) => onPick(e.target.value)}
        >
          <option value="">{empty}</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
    </Field>
  );

  return (
    <form
      ref={form}
      noValidate
      onSubmit={onSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 space-y-4 overflow-y-auto px-5 pt-1 pb-6">
        <p className="text-muted-foreground">Fields marked * are required.</p>
        {select(
          'position',
          'Position',
          true,
          'Choose a position',
          WARDEN_POSITIONS
        )}
        {input('name', 'Name', 'text')}
        {needsTenancy(draft.position) && (
          <>
            {select(
              'tenancy',
              'Tenancy',
              true,
              tenancies.length ? 'Choose a tenancy' : 'Add a tenant first',
              tenancies.map((t) => t.name),
              (tenancy) => {
                const its =
                  tenancies.find((t) => t.name === tenancy)?.levels ?? [];
                // With one level there is nothing to choose.
                set({ tenancy, level: its.length === 1 ? its[0]! : '' });
              }
            )}
            {select(
              'level',
              'Level or unit',
              true,
              draft.tenancy
                ? 'Choose a level or unit'
                : 'Choose a tenancy first',
              levels
            )}
          </>
        )}
        {input('phone', 'Phone', 'tel')}
        {input('email', 'Email', 'email')}
        {input('location', 'Location', 'text')}
        {select(
          'trainingLevel',
          'Training level',
          false,
          'Not recorded',
          TRAINING_LEVELS
        )}
        {input('trainedOn', 'Training date', 'date')}
      </div>
      <div className="border-t border-border px-5 py-4">
        <FormButtons save="Save" onCancel={onCancel} />
      </div>
    </form>
  );
}
