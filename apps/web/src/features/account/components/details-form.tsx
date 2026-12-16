import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Field, INPUT } from '@/components/field';
import { FormButtons, useFormFocus } from '@/components/form';
import { useManagers } from '@/features/managers/store';
import { validateDetails, type Details } from '../logic';
import { useAccount } from '../store';

const FIELDS: {
  name: keyof Details;
  label: string;
  required: boolean;
  type: string;
  autoComplete: string;
}[] = [
  {
    name: 'firstName',
    label: 'First name',
    required: true,
    type: 'text',
    autoComplete: 'given-name',
  },
  {
    name: 'lastName',
    label: 'Last name',
    required: true,
    type: 'text',
    autoComplete: 'family-name',
  },
  {
    name: 'phone',
    label: 'Contact number',
    required: false,
    type: 'tel',
    autoComplete: 'tel',
  },
  {
    name: 'username',
    label: 'Username',
    required: true,
    type: 'text',
    autoComplete: 'username',
  },
];

export function DetailsForm({
  customerId,
  email,
  onClose,
}: {
  /** The rows that can't be changed, each for a dl. */
  customerId: ReactNode;
  email: ReactNode;
  onClose: (saved: boolean) => void;
}) {
  const id = useId();
  const { account, update } = useAccount();
  const { managers } = useManagers();
  const [draft, setDraft] = useState<Details>({
    firstName: account.firstName,
    lastName: account.lastName,
    phone: account.phone ?? '',
    username: account.username,
  });
  const [failedSaves, setFailedSaves] = useState(0);
  const form = useFormFocus(failedSaves);
  const validate = () =>
    validateDetails(
      draft,
      managers.map((m) => m.username)
    );
  const errors = failedSaves ? validate() : {};

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(validate()).length) {
      setFailedSaves((n) => n + 1);
      return;
    }
    update({
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      phone: draft.phone.trim() || null,
      username: draft.username.trim(),
    });
    onClose(true);
  };

  return (
    <form ref={form} noValidate onSubmit={onSubmit} className="mt-2 mb-5">
      <dl className="mb-2 border-b border-border">{customerId}</dl>
      <p className="text-sm text-muted-foreground">
        Fields marked * are required.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <Field
            key={f.name}
            id={`${id}-${f.name}`}
            label={f.label}
            required={f.required}
            error={errors[f.name]}
          >
            {(describedBy) => (
              <input
                id={`${id}-${f.name}`}
                type={f.type}
                autoComplete={f.autoComplete}
                value={draft[f.name]}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, [f.name]: e.target.value }))
                }
                aria-required={f.required || undefined}
                aria-invalid={errors[f.name] ? true : undefined}
                aria-describedby={describedBy}
                className={INPUT}
              />
            )}
          </Field>
        ))}
      </div>
      <dl className="mt-4 mb-2">{email}</dl>
      <FormButtons save="Save" onCancel={() => onClose(false)} />
    </form>
  );
}
