import { describe, expect, it, vi } from 'vitest';
import { createClient, SimproError } from './client';
import { uatSettings } from './settings';

const ENV = {
  NODE_ENV: 'development',
  SIMPRO_UAT_MCP_URL: 'https://mcp.example/simprouat/mcp',
  SIMPRO_UAT_MCP_KEY: 'secret-key',
  SIMPRO_UAT_COMPANY_ID: '7',
  SIMPRO_UAT_CUSTOMER_ID: '42',
} as const;
const settings = uatSettings(ENV)!;

/** Answers as the server does: JSON for the first request, an event stream
 * for a tool. */
const fakeServer = (answer: unknown, isError = false) =>
  vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
    const { method, id } = JSON.parse(String(init?.body));
    if (method === 'initialize')
      return new Response(JSON.stringify({ jsonrpc: '2.0', id, result: {} }), {
        headers: { 'mcp-session-id': 'session-1' },
      });
    if (method !== 'tools/call') return new Response(null, { status: 202 });
    const result = {
      isError,
      content: [{ type: 'text', text: JSON.stringify(answer) }],
    };
    return new Response(
      `event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id, result })}\n\n`
    );
  });

describe('uatSettings', () => {
  it('is on only in development with every setting', () => {
    expect(settings).toMatchObject({ companyId: 7, customerId: 42 });
    expect(uatSettings({ ...ENV, NODE_ENV: 'production' })).toBeNull();
    expect(uatSettings({ ...ENV, SIMPRO_UAT_MCP_KEY: '' })).toBeNull();
    expect(uatSettings({ ...ENV, SIMPRO_UAT_CUSTOMER_ID: 'abc' })).toBeNull();
  });

  it('refuses an address that is not UAT', () => {
    const live = {
      ...ENV,
      SIMPRO_UAT_MCP_URL: 'https://mcp.example/simpro/mcp',
    };
    expect(() => uatSettings(live)).toThrow('not the Simpro UAT address');
    for (const url of [
      'https://mcp.example/simprouat/../simpro/mcp',
      'https://mcp.example/simpro/mcp?x=/simprouat/',
      'http://mcp.example/simprouat/mcp',
      'nonsense',
    ])
      expect(() => uatSettings({ ...ENV, SIMPRO_UAT_MCP_URL: url })).toThrow(
        'not the Simpro UAT address'
      );
  });
});

describe('the client', () => {
  it('refuses a tool that is not on the list, before any request', async () => {
    const fetcher = fakeServer({});
    await expect(
      createClient(settings, fetcher).read('simprouat_create_job' as never, {})
    ).rejects.toThrow('not a read tool');
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('asks for the right company, in one session, and never caches', async () => {
    const fetcher = fakeServer({ sites: [] });
    const client = createClient(settings, fetcher);
    await Promise.all([
      client.read('simprouat_search_sites', { page: 1 }),
      client.read('simprouat_search_sites', { page: 2 }),
    ]);
    const bodies = fetcher.mock.calls.map(([, i]) =>
      JSON.parse(String(i!.body))
    );
    expect(bodies.filter((b) => b.method === 'initialize')).toHaveLength(1);
    const [, init] = fetcher.mock.calls.at(-1)!;
    expect(init!.cache).toBe('no-store');
    // A redirect could lead to another system with the same key.
    expect(init!.redirect).toBe('error');
    expect(new Headers(init!.headers).get('mcp-session-id')).toBe('session-1');
    expect(bodies.at(-1).params).toEqual({
      name: 'simprouat_search_sites',
      arguments: { page: 2, company_id: 7 },
    });
  });

  it('says what failed without the key, address or answer', async () => {
    const broken = [
      vi.fn(async () => new Response('secret-key', { status: 401 })),
      vi.fn(async () => {
        throw new Error('connect mcp.example secret-key');
      }),
      fakeServer('secret-key at mcp.example', true),
      vi.fn(async () => new Response('<html>secret-key</html>')),
      // The connection drops while the answer is being read.
      vi.fn(
        async () =>
          new Response(
            new ReadableStream({
              start: (c) => c.error(new TypeError('mcp.example secret-key')),
            })
          )
      ),
    ];
    for (const fetcher of broken) {
      const error = await createClient(settings, fetcher)
        .read('simprouat_search_sites', {})
        .catch((e: Error) => e);
      expect(error).toBeInstanceOf(SimproError);
      expect(`${error} ${(error as Error).cause}`).not.toMatch(
        /secret-key|mcp\.example/
      );
    }
  });

  it('keeps under the limit of requests a minute', async () => {
    vi.useFakeTimers();
    try {
      const at: number[] = [];
      const server = fakeServer({ sites: [] });
      const client = createClient(settings, (async (u, i) => {
        if (String(i?.body).includes('tools/call')) at.push(Date.now());
        return server(u, i);
      }) as typeof fetch);
      const reads = Promise.all(
        Array.from({ length: 70 }, () =>
          client.read('simprouat_search_sites', {})
        )
      );
      await vi.advanceTimersByTimeAsync(180_000);
      await reads;
      for (const start of at)
        expect(
          at.filter((t) => t >= start && t < start + 60_000).length
        ).toBeLessThan(60);
    } finally {
      vi.useRealTimers();
    }
  });

  it('tells a refusal from an answer it cannot read', async () => {
    const refuses = vi.fn(
      async (_u: unknown, i?: RequestInit) =>
        new Response(
          JSON.stringify(
            String(i?.body).includes('tools/call')
              ? { error: { code: -1, message: 'Too many tool calls' } }
              : { result: {} }
          )
        )
    );
    await expect(
      createClient(settings, refuses).read('simprouat_search_sites', {})
    ).rejects.toThrow('reported a problem');
  });

  it('opens a new session after a failure', async () => {
    const good = fakeServer({ sites: [1] });
    let down = true;
    const client = createClient(settings, (async (u, i) =>
      down ? new Response('', { status: 503 }) : good(u, i)) as typeof fetch);
    await expect(client.read('simprouat_search_sites', {})).rejects.toThrow();
    down = false;
    expect(await client.read('simprouat_search_sites', {})).toEqual({
      sites: [1],
    });
  });
});
