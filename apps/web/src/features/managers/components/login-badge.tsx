/** Login on or off in words, so colour is never the only signal. */
export function LoginBadge({ on }: { on: boolean }) {
  return (
    <span
      className={
        on
          ? 'inline-flex items-center rounded-sm bg-positive-soft px-2 py-0.5 text-sm font-medium whitespace-nowrap text-positive'
          : 'inline-flex items-center rounded-sm bg-muted px-2 py-0.5 text-sm font-medium whitespace-nowrap text-muted-foreground'
      }
    >
      {on ? 'Login on' : 'Login off'}
    </span>
  );
}
