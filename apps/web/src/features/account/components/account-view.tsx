'use client';

import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { OUTLINE } from '@/components/form';
import type { Account } from '@/lib/data/account';
import { fullName } from '@/features/managers/logic';
import { SampleMark } from '@/features/portal/data-mode';
import { PageBar } from '@/features/portal/page-bar';
import { formatDate } from '@/features/site/format';
import { checkPhoto, PHOTO_TYPES } from '../logic';
import { useAccount } from '../store';
import { Avatar } from './avatar';
import { DetailsForm } from './details-form';
import { useInPlaceForm } from './in-place-form';
import { PasswordForm } from './password-form';

const CARD = 'rounded-lg border border-border bg-surface px-5 py-5 md:px-6';

type CardProps = { onNotice: (text: string) => void };

export function AccountView() {
  const [notice, setNotice] = useState('');
  return (
    <>
      <PageBar
        title="My account"
        subtitle={
          <p>
            Your details and password <SampleMark />
          </p>
        }
      />
      <div className="max-w-3xl pt-3 pb-12">
        <p
          role="status"
          className="mb-1 min-h-5 text-sm font-medium text-positive"
        >
          {notice}
        </p>
        <div className="space-y-6">
          <PhotoCard onNotice={setNotice} />
          <DetailsCard onNotice={setNotice} />
          <PasswordCard onNotice={setNotice} />
        </div>
      </div>
    </>
  );
}

function PhotoCard({ onNotice }: CardProps) {
  const { account, update } = useAccount();
  const [problem, setProblem] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);

  const onChoose = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Lets the same file be chosen again after a problem.
    e.target.value = '';
    if (!file) return;
    onNotice('');
    const why = checkPhoto(file);
    setProblem(why ?? '');
    if (why) return;
    const reader = new FileReader();
    reader.onload = () => {
      update({ photo: String(reader.result) });
      onNotice('Photo saved.');
    };
    reader.onerror = () => setProblem('That photo could not be read.');
    reader.readAsDataURL(file);
  };

  return (
    <section aria-label="Photo" className={CARD}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <Avatar
          account={account}
          className="size-20 text-2xl"
          onError={() => {
            update({ photo: null });
            onNotice('');
            setProblem('That file is not a photo we can show. Try another.');
          }}
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-headline font-semibold wrap-break-word">
            {fullName(account)}
          </h2>
          <p className="text-muted-foreground">{account.role}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <input
            ref={picker}
            type="file"
            accept={PHOTO_TYPES.join(',')}
            tabIndex={-1}
            aria-label="Choose a photo"
            onChange={onChoose}
            className="sr-only"
          />
          <button
            ref={choose}
            type="button"
            onClick={() => picker.current?.click()}
            className={OUTLINE}
          >
            {account.photo ? 'Change photo' : 'Add photo'}
          </button>
          {account.photo && (
            <button
              type="button"
              onClick={() => {
                update({ photo: null });
                onNotice('Photo removed.');
                choose.current?.focus();
              }}
              className={OUTLINE}
            >
              Remove photo
            </button>
          )}
        </div>
      </div>
      {problem && (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {problem}
        </p>
      )}
    </section>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid gap-x-6 py-3 sm:grid-cols-3">
    <dt className="text-sm text-muted-foreground sm:pt-0.5">{label}</dt>
    <dd className="min-w-0 wrap-break-word sm:col-span-2">{children}</dd>
  </div>
);

// What only Adair can change, shown the same while editing.
const CustomerIdRow = ({ account }: { account: Account }) => (
  <Row label="Customer ID">
    <span className="font-medium">{account.customerId}</span>
  </Row>
);

const EmailRow = ({ account }: { account: Account }) => (
  <Row label="Email">
    {account.email}
    <p className="text-sm text-muted-foreground">
      To change it, call Adair on{' '}
      <a
        href="tel:1300213000"
        className="font-medium whitespace-nowrap text-primary hover:underline"
      >
        1300 213 000
      </a>
      .
    </p>
  </Row>
);

function DetailsCard({ onNotice }: CardProps) {
  const { account } = useAccount();
  const { editing, setEditing, opener } = useInPlaceForm();
  return (
    <section aria-labelledby="your-details" className={CARD}>
      <div className="flex min-h-11 items-center justify-between gap-4 md:min-h-10">
        <h2
          id="your-details"
          className="font-display text-headline font-semibold"
        >
          Your details
        </h2>
        {!editing && (
          <button
            ref={opener}
            type="button"
            aria-label="Edit details"
            onClick={() => {
              onNotice('');
              setEditing(true);
            }}
            className={OUTLINE}
          >
            Edit
          </button>
        )}
      </div>
      {editing ? (
        <DetailsForm
          customerId={<CustomerIdRow account={account} />}
          email={<EmailRow account={account} />}
          onClose={(saved) => {
            setEditing(false);
            if (saved) onNotice('Details saved.');
          }}
        />
      ) : (
        <dl className="mt-2 divide-y divide-border">
          <CustomerIdRow account={account} />
          <Row label="Name">{fullName(account)}</Row>
          <Row label="Contact number">{account.phone ?? 'Not given'}</Row>
          <Row label="Username">{account.username}</Row>
          <EmailRow account={account} />
        </dl>
      )}
      <p className="mt-2 border-t border-border pt-4 text-sm text-muted-foreground">
        Account opened {formatDate(account.openedOn)}. Last updated{' '}
        {formatDate(account.updatedOn)}.
      </p>
    </section>
  );
}

function PasswordCard({ onNotice }: CardProps) {
  const { editing, setEditing, opener } = useInPlaceForm();
  return (
    <section aria-labelledby="password" className={CARD}>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-4 md:min-h-10">
        <h2 id="password" className="font-display text-headline font-semibold">
          Password
        </h2>
        {!editing && (
          <button
            ref={opener}
            type="button"
            onClick={() => {
              onNotice('');
              setEditing(true);
            }}
            className={OUTLINE}
          >
            Change password
          </button>
        )}
      </div>
      {editing && (
        <PasswordForm
          onClose={(saved) => {
            setEditing(false);
            if (saved) onNotice('Password changed.');
          }}
        />
      )}
    </section>
  );
}
