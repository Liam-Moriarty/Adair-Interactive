import { describe, expect, it } from 'vitest';
import { reportItems } from './report';

const compliance = {
  documents: [
    {
      kind: 'diagram' as const,
      fileName: 'd.pdf',
      uploadedOn: '2023-03-01',
      validUntil: '2028-03-01',
    },
  ],
  trainings: [
    {
      kind: 'training' as const,
      lastDone: '2025-11-02',
      frequency: 'Annually' as const,
      nextDue: '2026-11-02',
    },
  ],
};

describe('reportItems', () => {
  it('dates every row by when it stays valid until', () => {
    const items = reportItems(compliance, '2026-12-15');
    expect(items.map((i) => [i.met, i.validUntil])).toEqual([
      [true, '2028-03-01'],
      [false, null],
      [false, '2026-11-02'],
      [false, null],
    ]);
  });
});
