'use client';

/** For a failure above the pages, such as Simpro UAT not answering. Says
 * nothing about the cause: the terminal has it. */
export default function AppError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-display font-semibold">
        We couldn’t load this page
      </h1>
      <p className="mt-2 text-muted-foreground">
        Something went wrong on our side. Wait a moment, then try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover md:h-10"
      >
        Try again
      </button>
    </main>
  );
}
