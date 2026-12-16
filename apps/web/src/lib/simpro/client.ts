import 'server-only';
import type { UatSettings } from './settings';

/** Every tool the app may use. All of them only read. */
const READ_TOOLS = [
  'simprouat_list_companies',
  'simprouat_search_sites',
  'simprouat_search_jobs',
  'simprouat_list_schedules',
] as const;
export type ReadTool = (typeof READ_TOOLS)[number];

/** Says what failed and nothing else: no key, address or record, since an
 * error can end up on a screen or in a log. */
export class SimproError extends Error {
  override name = 'SimproError';
  /** Asking again would give the same answer. */
  readonly final: boolean;
  constructor(message: string, { final = false } = {}) {
    super(message);
    this.final = final;
  }
}

export type SimproClient = {
  read: (
    tool: ReadTool,
    args: Record<string, unknown>
  ) => Promise<Record<string, unknown>>;
};

/** A search of 100 jobs takes about 3 seconds. */
const TIMEOUT = 60_000;

/** UAT takes at most 60 requests a minute and refuses the rest, so they are
 * sent no closer together than this, in milliseconds. */
const SPACING = 1100;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** The JSON in an answer, which comes as it is or as an event stream. */
function parseAnswer(text: string): unknown {
  const json = text.trimStart().startsWith('{')
    ? text
    : (text
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .at(-1)
        ?.slice('data:'.length) ?? '');
  return JSON.parse(json);
}

/** Talks to the Simpro UAT MCP server, reading only. */
export function createClient(
  settings: UatSettings,
  fetcher: typeof fetch = fetch
): SimproClient {
  let nextId = 0;
  let session: Promise<string | null> | null = null;

  let nextTurn = 0;
  async function turn() {
    const now = Date.now();
    const mine = Math.max(now, nextTurn);
    nextTurn = mine + SPACING;
    if (mine > now) await new Promise((go) => setTimeout(go, mine - now));
  }

  async function post(
    body: Record<string, unknown>,
    sessionId: string | null
  ): Promise<{ text: string; sessionId: string | null }> {
    let response: Response;
    let text: string;
    try {
      response = await fetcher(settings.url, {
        method: 'POST',
        // Next.js would otherwise be free to keep the answer on disk.
        cache: 'no-store',
        // Nothing may lead this key to another system.
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT),
        headers: {
          Authorization: `Bearer ${settings.key}`,
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
          ...(sessionId ? { 'mcp-session-id': sessionId } : {}),
        },
        body: JSON.stringify({ jsonrpc: '2.0', ...body }),
      });
      text = await response.text();
    } catch {
      throw new SimproError('Simpro UAT could not be reached.');
    }
    if (response.status === 401)
      throw new SimproError(
        'Simpro UAT did not accept the key (401). Check that SIMPRO_UAT_MCP_KEY in .env.local is the whole key: it is one very long line.',
        { final: true }
      );
    if (!response.ok)
      throw new SimproError(
        `Simpro UAT refused the request (${response.status}).`
      );
    return {
      text,
      sessionId: response.headers.get('mcp-session-id') ?? sessionId,
    };
  }

  async function open(): Promise<string | null> {
    const { sessionId } = await post(
      {
        id: ++nextId,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'portal-prototype', version: '0' },
        },
      },
      null
    );
    await post({ method: 'notifications/initialized' }, sessionId);
    return sessionId;
  }

  return {
    async read(tool, args) {
      if (!READ_TOOLS.includes(tool))
        throw new SimproError('That is not a read tool this app may use.', {
          final: true,
        });
      await turn();
      session ??= open();
      try {
        const { text } = await post(
          {
            id: ++nextId,
            method: 'tools/call',
            params: {
              name: tool,
              arguments: { ...args, company_id: settings.companyId },
            },
          },
          await session
        );
        return readResult(text, tool);
      } catch (error) {
        // The next call starts again, in case the session has expired.
        session = null;
        throw error;
      }
    },
  };
}

function readResult(text: string, tool: ReadTool): Record<string, unknown> {
  const unreadable = new SimproError(`Simpro UAT gave no answer to ${tool}.`);
  try {
    const answer = parseAnswer(text);
    const result = isRecord(answer) ? answer.result : null;
    const refused = isRecord(answer) && answer.error;
    if (refused || (isRecord(result) && result.isError))
      throw new SimproError(`Simpro UAT reported a problem with ${tool}.`);
    if (!isRecord(result) || !Array.isArray(result.content)) throw unreadable;
    const first: unknown = result.content[0];
    const data: unknown = JSON.parse(
      isRecord(first) && typeof first.text === 'string' ? first.text : ''
    );
    if (!isRecord(data)) throw unreadable;
    return data;
  } catch (error) {
    if (error instanceof SimproError) throw error;
    // Not passed on as the cause: it can quote the answer.
    throw unreadable;
  }
}
