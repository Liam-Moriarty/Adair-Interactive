'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { REPORT_TYPES, type ReportType } from '@/lib/data/reports';
import { SitePicker } from '@/features/managers/components/site-picker';
import { Tick } from '@/features/managers/components/tick';
import { useManagers } from '@/features/managers/store';
import { PageBar } from '@/features/portal/page-bar';
import { todayIso } from '@/features/site/format';
import { suggestTitle, validateReport, type ReportDraft } from '../logic';
import { useReports } from '../store';

const LABELS: Record<keyof ReportDraft, string> = {
  title: 'Title',
  types: 'What to include',
  siteIds: 'Sites',
};

export const BackToReports = () => (
  <Link
    href="/reports"
    className="-ml-2 inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted md:h-10"
  >
    <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
    Back to reports
  </Link>
);

export function ReportForm() {
  const { sites } = useManagers();
  const { add, clearNotice } = useReports();
  const router = useRouter();
  const id = useId();
  const [types, setTypes] = useState<ReportType[]>([]);
  const [siteIds, setSiteIds] = useState<number[]>([]);
  // Null until it is changed by hand; until then it follows the types.
  const [ownTitle, setOwnTitle] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(0);
  const summary = useRef<HTMLDivElement>(null);

  const draft: ReportDraft = {
    title: ownTitle ?? suggestTitle(types, todayIso()),
    types,
    siteIds,
  };
  const errors = submitted ? validateReport(draft) : {};
  const errorList = Object.keys(errors) as (keyof ReportDraft)[];
  const fieldId = (field: keyof ReportDraft) => `${id}-${field}`;
  const errorId = (field: keyof ReportDraft) => `${id}-${field}-error`;

  // A message from an earlier deletion would be stale on the way back.
  useEffect(() => clearNotice(), [clearNotice]);

  // After a failed try, move focus to the list of problems.
  useEffect(() => {
    if (submitted) summary.current?.focus();
  }, [submitted]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(validateReport(draft)).length) {
      setSubmitted((n) => n + 1);
      return;
    }
    router.push(`/reports/${add(draft).id}`);
  };

  return (
    <>
      <PageBar back={<BackToReports />} />
      <div className="max-w-4xl pt-6 pb-12">
        <h1 className="font-display text-display font-semibold">New report</h1>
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
              Fix these first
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
          <div className="max-w-lg">
            <label
              htmlFor={fieldId('title')}
              className="block font-display text-headline font-semibold"
            >
              {LABELS.title} <span aria-hidden="true">*</span>
            </label>
            <input
              id={fieldId('title')}
              type="text"
              autoComplete="off"
              value={draft.title}
              onChange={(e) => setOwnTitle(e.target.value)}
              aria-required
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={
                errors.title
                  ? `${errorId('title')} ${id}-title-hint`
                  : `${id}-title-hint`
              }
              className="mt-3 h-11 w-full rounded-md border border-input bg-surface px-3 text-base text-foreground aria-invalid:border-destructive md:h-10"
            />
            <p
              id={`${id}-title-hint`}
              className="mt-1 text-sm text-muted-foreground"
            >
              Leave it empty and it fills itself in from what you tick below.
            </p>
            {errors.title && (
              <p
                id={errorId('title')}
                className="mt-1 text-sm font-medium text-destructive"
              >
                {errors.title}
              </p>
            )}
          </div>

          <fieldset
            id={fieldId('types')}
            tabIndex={-1}
            aria-describedby={errors.types ? errorId('types') : undefined}
            aria-invalid={errors.types ? true : undefined}
            className="focus:outline-none"
          >
            <legend className="font-display text-headline font-semibold">
              {LABELS.types} <span aria-hidden="true">*</span>
            </legend>
            {errors.types && (
              <p
                id={errorId('types')}
                className="mt-2 text-sm font-medium text-destructive"
              >
                {errors.types}
              </p>
            )}
            <div className="mt-3 grid gap-x-6 gap-y-3 md:grid-cols-2">
              {REPORT_TYPES.map((t) => (
                <Tick
                  key={t.key}
                  label={t.name}
                  hint={t.lists}
                  checked={types.includes(t.key)}
                  onChange={(on) =>
                    setTypes(
                      on ? [...types, t.key] : types.filter((k) => k !== t.key)
                    )
                  }
                />
              ))}
            </div>
          </fieldset>

          <SitePicker
            id={fieldId('siteIds')}
            legend={LABELS.siteIds}
            sites={sites}
            value={siteIds}
            onChange={setSiteIds}
            error={errors.siteIds}
            errorId={errorId('siteIds')}
          />

          <div className="flex flex-wrap gap-3 border-t border-border pt-6">
            <button
              type="submit"
              className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed md:h-10"
            >
              Generate report
            </button>
            <Link
              href="/reports"
              className="inline-flex h-11 items-center rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
