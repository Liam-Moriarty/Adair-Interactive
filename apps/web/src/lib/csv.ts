function field(value: string): string {
  // A leading = + - @ makes spreadsheets run the cell as a formula.
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** Rows as CSV text that spreadsheets open with accents intact. */
export function toCsv(rows: ReadonlyArray<readonly string[]>): string {
  const lines = rows.map((cells) => cells.map(field).join(','));
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function downloadCsv(text: string, fileName: string) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Safari needs the URL a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A file leaves the app and its banner behind, so it says itself that it
 * holds test data. */
export const downloadName = (fileName: string, testData: boolean) =>
  testData ? `test-data-${fileName}` : fileName;

export function withTestNote(text: string, testData: boolean): string {
  if (!testData) return text;
  const mark = text.startsWith('\uFEFF') ? '\uFEFF' : '';
  const note =
    '"Test data from Simpro UAT. Diagram and manual dates, managers, wardens and tenants are made up."';
  return `${mark}${note}\r\n${text.slice(mark.length)}`;
}
