import { AsyncLocalStorage } from 'node:async_hooks';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SimproError, type ReadTool, type SimproClient } from './client';
import { keepFor, loadUat, startLoader, uatData } from './load';

const TODAY = '2024-11-30';

/** Invented records, 100 to a page as Simpro gives them. */
function fakeClient(records: {
  sites?: number;
  done?: Record<string, unknown>[];
  open?: Record<string, unknown>[];
  schedules?: Record<string, unknown>[];
}) {
  const asked: [ReadTool, Record<string, unknown>][] = [];
  const page = (all: unknown[], args: Record<string, unknown>) => {
    const from = (Number(args.page) - 1) * 100;
    return all.slice(from, from + 100);
  };
  const client: SimproClient = {
    async read(tool, args) {
      asked.push([tool, args]);
      if (tool === 'simprouat_search_sites') {
        const all = Array.from({ length: records.sites ?? 1 }, (_, i) => ({
          id: i + 1,
          name: `Site ${i + 1}`,
          address_parts: null,
        }));
        return { sites: page(all, args) };
      }
      if (tool === 'simprouat_search_jobs') {
        const open = (args.stages as string[]).includes('Pending');
        return { jobs: page((open ? records.open : records.done) ?? [], args) };
      }
      return { schedules: page(records.schedules ?? [], args) };
    },
  };
  const calls = (tool: ReadTool) =>
    asked.filter(([t]) => t === tool).map(([, args]) => args);
  return { client, calls };
}
const doneJob = (id: number, siteId = 1) => ({
  id,
  stage: 'Complete',
  status: null,
  site: { id: siteId },
  completed_date: '2024-06-01',
  due_date: null,
  description: 'Warden training',
});

describe('loadUat', () => {
  it('reads every page of the client’s sites and training jobs', async () => {
    const { client, calls } = fakeClient({
      sites: 250,
      done: Array.from({ length: 130 }, (_, i) => doneJob(i + 1)),
    });
    const data = await loadUat(client, 42, TODAY);
    expect(data.sites).toHaveLength(250);
    expect(calls('simprouat_search_sites').map((c) => c.page)).toEqual([
      1, 2, 3,
    ]);
    expect(data.training.get(1)!.visits).toHaveLength(130);
    for (const c of calls('simprouat_search_jobs'))
      expect(c).toMatchObject({ customer_id: 42, description: 'Training' });
  });

  it('takes the training check from Simpro', async () => {
    const { client } = fakeClient({ sites: 2, done: [doneJob(1, 1)] });
    const { sites } = await loadUat(client, 42, TODAY);
    expect(sites.map((s) => s.checks!.training)).toEqual(['met', 'missing']);
  });

  it('asks for schedules in pieces of at most 31 days, without gaps', async () => {
    const { client, calls } = fakeClient({});
    await loadUat(client, 42, TODAY);
    const windows = calls('simprouat_list_schedules')
      .map((c) => [String(c.date_from), String(c.date_to)] as const)
      .sort();
    expect(windows[0]![0]).toBe('2024-10-30');
    const days = (a: string, b: string) =>
      (Date.parse(b) - Date.parse(a)) / 86_400_000;
    windows.forEach(([from, to], i) => {
      expect(days(from, to)).toBeLessThan(31);
      if (i) expect(days(windows[i - 1]![1], from)).toBe(1);
    });
    expect(days(TODAY, windows.at(-1)![1])).toBeGreaterThanOrEqual(60);
  });

  it('does not take an answer without a list for an empty one', async () => {
    const client: SimproClient = {
      read: async () => ({ error: 'daily limit reached' }),
    };
    await expect(loadUat(client, 42, TODAY, 0)).rejects.toThrow('without');
  });

  it('asks again when one request fails, but not for ever', async () => {
    const { client } = fakeClient({ sites: 2 });
    const failing = (times: number, error = new SimproError('busy')) => {
      let left = times;
      const read = vi.fn<SimproClient['read']>(async (tool, args) => {
        if (tool === 'simprouat_search_sites' && left-- > 0) throw error;
        return client.read(tool, args);
      });
      return { read };
    };
    const data = await loadUat(failing(4), 42, TODAY, 0);
    expect(data.sites).toHaveLength(2);
    await expect(loadUat(failing(5), 42, TODAY, 0)).rejects.toThrow('busy');
  });

  it('does not ask again with a key that was refused', async () => {
    const read = vi
      .fn<SimproClient['read']>()
      .mockRejectedValue(new SimproError('no', { final: true }));
    await expect(loadUat({ read }, 42, TODAY, 0)).rejects.toThrow('no');
    // One for each of the six lists, none of them twice.
    expect(read).toHaveBeenCalledTimes(6);
  });

  it('asks for all finished training, however old', async () => {
    const { client, calls } = fakeClient({});
    await loadUat(client, 42, TODAY);
    for (const c of calls('simprouat_search_jobs'))
      expect(c).not.toHaveProperty('issued_from');
  });

  it('stops rather than read for ever', async () => {
    const client: SimproClient = {
      read: vi.fn(async () => ({
        sites: Array.from({ length: 100 }, (_, i) => ({ id: i, name: 'x' })),
        jobs: [],
        schedules: [],
      })),
    };
    await expect(loadUat(client, 42, TODAY)).rejects.toThrow('more than');
  });
});

describe('keepFor', () => {
  it('loads once for callers that arrive together, and again later', async () => {
    let clock = 0;
    let loads = 0;
    const get = keepFor(
      1000,
      async () => ++loads,
      () => clock
    );
    expect(await Promise.all([get(), get()])).toEqual([1, 1]);
    clock = 1000;
    expect(await get()).toBe(2);
  });

  it('does not keep a failure', async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValue('ok');
    const get = keepFor(1000, load);
    await expect(get()).rejects.toThrow('down');
    expect(await get()).toBe('ok');
  });
});

describe('uatData', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('uses a corrected key straight away', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('SIMPRO_UAT_MCP_URL', 'https://mcp.example/simprouat/mcp');
    vi.stubEnv('SIMPRO_UAT_COMPANY_ID', '7');
    vi.stubEnv('SIMPRO_UAT_CUSTOMER_ID', '42');
    vi.stubEnv('SIMPRO_UAT_MCP_KEY', 'first');
    const sent: (string | null)[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        sent.push(new Headers(init.headers).get('authorization'));
        return new Response('', { status: 401 });
      })
    );
    await expect(uatData()).rejects.toThrow('not running');
    startLoader();
    for (const key of ['wrong', 'right']) {
      vi.stubEnv('SIMPRO_UAT_MCP_KEY', key);
      await expect(uatData()).rejects.toThrow('401');
      expect(sent.at(-1)).toBe(`Bearer ${key}`);
    }
  });

  it('never starts a request while a page is being drawn', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('SIMPRO_UAT_MCP_URL', 'https://mcp.example/simprouat/mcp');
    vi.stubEnv('SIMPRO_UAT_COMPANY_ID', '7');
    vi.stubEnv('SIMPRO_UAT_CUSTOMER_ID', '42');
    vi.stubEnv('SIMPRO_UAT_MCP_KEY', 'another');
    const page = new AsyncLocalStorage<string>();
    const seen: (string | undefined)[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        seen.push(page.getStore());
        return new Response('', { status: 401 });
      })
    );
    startLoader();
    await page.run('a page', () => expect(uatData()).rejects.toThrow('401'));
    expect(seen.length).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(new Set([undefined]));
  });
});
