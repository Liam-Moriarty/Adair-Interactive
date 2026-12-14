import { describe, expect, it } from 'vitest';
import type { Site } from '@/lib/data/types';
import { CSV_COLUMNS, csvFileName, sitesToCsv } from './csv';

const base: Site = {
  id: 9731,
  name: 'Smith & Sons "Cold" Store, Unit 2',
  address: {
    street: 'Building B\nWharf Lane',
    suburb: 'Port Kembla',
    state: 'NSW',
    postcode: '2505',
    country: 'Australia',
  },
  checks: { diagram: 'met', manual: 'met', training: 'missing' },
  managers: ['Alex Nguyen'],
};

// Minimal RFC 4180 reader, enough to check the export round-trips.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && text[i + 1] === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else field += ch;
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
}

describe('sitesToCsv', () => {
  it('starts with a byte-order mark and the 12 columns', () => {
    const csv = sitesToCsv([]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(parseCsv(csv.slice(1))[0]).toEqual([...CSV_COLUMNS]);
    expect(CSV_COLUMNS).toEqual([
      'ID',
      'Description',
      'Address',
      'City',
      'State',
      'Postal Code',
      'Country',
      'Evacuation diagram',
      'Emergency manual',
      'Training',
      'Checks met',
      'Compliance',
    ]);
  });

  it('writes each field so it reads back unchanged', () => {
    const rows = parseCsv(sitesToCsv([base]).slice(1));
    expect(rows[1]).toEqual([
      '9731',
      'Smith & Sons "Cold" Store, Unit 2',
      'Building B\nWharf Lane',
      'Port Kembla',
      'NSW',
      '2505',
      'Australia',
      'Met',
      'Met',
      'Missing',
      '2',
      'Incomplete',
    ]);
  });

  it('ends every record with CRLF', () => {
    expect(sitesToCsv([base]).endsWith('\r\n')).toBe(true);
  });

  it('writes No data and a blank count for a site without data', () => {
    const rows = parseCsv(sitesToCsv([{ ...base, checks: null }]).slice(1));
    expect(rows[1]!.slice(7)).toEqual([
      'No data',
      'No data',
      'No data',
      '',
      'No data',
    ]);
  });

  it('stops a spreadsheet running a field as a formula', () => {
    const rows = parseCsv(
      sitesToCsv([
        {
          ...base,
          name: '=SUM(A1)',
          address: { ...base.address, street: '-18 Lane' },
        },
      ]).slice(1)
    );
    expect(rows[1]![1]).toBe("'=SUM(A1)");
    expect(rows[1]![2]).toBe("'-18 Lane");
  });
});

describe('csvFileName', () => {
  it('names the file with the day', () => {
    expect(csvFileName(new Date(2026, 11, 14, 9, 30))).toBe(
      'adair-sites-2026-12-14.csv'
    );
  });
});
