import { describe, expect, it } from 'vitest';
import { getCompanyDocuments } from './company-documents';
import { toIso, todayInSydney } from './site-detail';

describe('sample company documents', () => {
  it('has unique ids and names and no date in the future', async () => {
    const docs = await getCompanyDocuments();
    expect(docs.length).toBeGreaterThanOrEqual(10);
    expect(new Set(docs.map((d) => d.id)).size).toBe(docs.length);
    expect(new Set(docs.map((d) => d.name)).size).toBe(docs.length);
    const today = toIso(todayInSydney());
    for (const d of docs) expect(d.addedOn <= today).toBe(true);
  });

  it('hands out copies', async () => {
    (await getCompanyDocuments())[0]!.name = 'changed';
    expect((await getCompanyDocuments())[0]!.name).not.toBe('changed');
  });
});
