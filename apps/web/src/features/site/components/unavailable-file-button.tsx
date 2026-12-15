/** Files are not part of the prototype, so their buttons are disabled; a
 * FilesNote above the list says why. */
export function UnavailableFileButton({
  label,
  fileName,
}: {
  label: string;
  fileName: string;
}) {
  return (
    <button
      type="button"
      disabled
      className="h-11 shrink-0 self-start rounded-md bg-muted px-4 text-sm font-medium text-ink-subtle md:h-10 md:self-auto"
    >
      {label}{' '}
      <span className="sr-only">
        {fileName} (not available in the prototype)
      </span>
    </button>
  );
}

export function FilesNote() {
  return (
    <p className="mb-2 text-sm text-muted-foreground">
      Files are not available in the prototype, so they cannot be opened or
      downloaded.
    </p>
  );
}
