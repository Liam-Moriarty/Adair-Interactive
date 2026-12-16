import { useId, useState, type FormEvent } from 'react';
import { Check, Circle } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, INPUT } from '@/components/field';
import { FormButtons, useFormFocus } from '@/components/form';
import { passwordRules, validatePassword, type PasswordChange } from '../logic';
import { useAccount } from '../store';

const FIELDS: {
  name: keyof PasswordChange;
  label: string;
  autoComplete: string;
}[] = [
  {
    name: 'current',
    label: 'Current password',
    autoComplete: 'current-password',
  },
  { name: 'next', label: 'New password', autoComplete: 'new-password' },
  {
    name: 'confirm',
    label: 'New password again',
    autoComplete: 'new-password',
  },
];

/** Checks the new password and drops it: nothing is stored or sent. The
 * current one can't be checked until sign-in is built. */
export function PasswordForm({
  onClose,
}: {
  onClose: (saved: boolean) => void;
}) {
  const id = useId();
  const { account } = useAccount();
  const [draft, setDraft] = useState<PasswordChange>({
    current: '',
    next: '',
    confirm: '',
  });
  const [show, setShow] = useState(false);
  const [failedSaves, setFailedSaves] = useState(0);
  const form = useFormFocus(failedSaves);
  const errors = failedSaves ? validatePassword(draft) : {};

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(validatePassword(draft)).length) {
      setFailedSaves((n) => n + 1);
      return;
    }
    onClose(true);
  };

  return (
    <form
      ref={form}
      noValidate
      onSubmit={onSubmit}
      className="mt-4 max-w-sm space-y-4"
    >
      {/* Tells a password manager whose password this is. */}
      <input
        type="text"
        autoComplete="username"
        value={account.username}
        readOnly
        hidden
      />
      {FIELDS.map((f) => (
        <div key={f.name}>
          <Field
            id={`${id}-${f.name}`}
            label={f.label}
            required
            error={errors[f.name]}
          >
            {(describedBy) => (
              <input
                id={`${id}-${f.name}`}
                type={show ? 'text' : 'password'}
                autoComplete={f.autoComplete}
                value={draft[f.name]}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, [f.name]: e.target.value }))
                }
                aria-required
                aria-invalid={errors[f.name] ? true : undefined}
                aria-describedby={
                  f.name === 'next'
                    ? [describedBy, `${id}-rules`].filter(Boolean).join(' ')
                    : describedBy
                }
                className={INPUT}
              />
            )}
          </Field>
          {f.name === 'next' && (
            <ul
              id={`${id}-rules`}
              aria-label="Password rules"
              className="mt-2 space-y-1 text-sm"
            >
              {passwordRules(draft.next).map((rule) => {
                const Icon = rule.met ? Check : Circle;
                return (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-2 ${rule.met ? 'text-positive' : 'text-muted-foreground'}`}
                  >
                    <Icon
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>
                      {rule.met && <span className="sr-only">Met:</span>}{' '}
                      {rule.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ))}
      <label className="flex min-h-11 w-fit items-center gap-3 text-sm md:min-h-8">
        <Checkbox checked={show} onCheckedChange={setShow} />
        Show passwords
      </label>
      <FormButtons save="Save password" onCancel={() => onClose(false)} />
    </form>
  );
}
