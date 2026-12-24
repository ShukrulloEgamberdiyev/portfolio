import { onApplicationAttempt, type AttemptPhase } from './applicationTransport';

/**
 * Safety net only. Normally /api/lead keeps the application in the site's own queue (or the CRM) and nothing stays here. When neither confirmed it
 * (server down, or it reached Google Sheets only), the copy goes to the CRM through /api/crm-lead later.
 * The visitor's success or error screen never depends on it.
 * What the CRM has not confirmed yet waits in this browser and is sent again on the next page view, for at
 * most 7 days. The submission id keeps repeats from becoming second leads.
 */
const KEY = 'fazo.crm.outbox';
const TTL_MS = 7 * 86_400_000;
const MAX_ITEMS = 10;
/** While the Sheets request runs (25 s at most) the item is only kept; if the page was closed meanwhile, the next view sends it. */
const HOLD_MS = 60_000;
type Item = { at: number; payload: Record<string, string>; holdUntil?: number; prev?: Item };
/** Used only when this browser refuses storage: the application is still sent, just not kept after the page is closed. */
let memory: Item[] | null = null;

export const readOutbox = (now = Date.now()): Item[] => {
  try {
    const list = memory ?? (JSON.parse(localStorage.getItem(KEY) || '[]') as Item[]);
    return Array.isArray(list) ? list.filter((x) => x?.payload?.submissionId && now - x.at < TTL_MS) : [];
  } catch { return []; }
};
const write = (list: Item[]) => {
  const kept = list.slice(-MAX_ITEMS);
  try {
    if (kept.length) localStorage.setItem(KEY, JSON.stringify(kept)); else localStorage.removeItem(KEY);
    memory = null;
  } catch { memory = kept; }
};
const same = (a: Item, b: Item) => a.at === b.at && a.payload.submissionId === b.payload.submissionId;

/** true = finished with this item (accepted, or repeating is pointless); false = try again later. */
async function send(item: Item): Promise<boolean> {
  try {
    const r = await fetch('/api/crm-lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item.payload), keepalive: true });
    if (r.ok) return true;
    if (r.status === 503) return ((await r.json().catch(() => ({}))) as { configured?: boolean }).configured === false;
    return r.status >= 400 && r.status < 500 && r.status !== 429;
  } catch { return false; }
}

let running: Promise<void> | null = null;
export function flushOutbox(): Promise<void> {
  running ??= (async () => {
    for (const item of readOutbox()) {
      if ((item.holdUntil ?? 0) > Date.now()) continue;
      const done = await send(item);
      if (done) write(readOutbox().filter((x) => !same(x, item)));
      else break; // the CRM is unreachable: the rest waits too
    }
  })().finally(() => { running = null; });
  return running;
}

export function mirrorToCrm(payload: Record<string, string>, phase: AttemptPhase = 'sent') {
  const { token: _token, ...rest } = payload;
  void _token;
  // A corrected application replaces the waiting older version of the same id.
  const now = Date.now();
  const list = readOutbox();
  const others = list.filter((x) => x.payload.submissionId !== rest.submissionId);
  const waiting = list.find((x) => x.payload.submissionId === rest.submissionId);
  if (phase === 'started') {
    const prev = waiting && !waiting.holdUntil ? waiting : waiting?.prev;
    write([...others, { at: now, payload: rest, holdUntil: now + HOLD_MS, ...(prev ? { prev } : {}) }]);
    return;
  }
  if (phase === 'stored') { write(others); return; } // our server has this version, older ones are obsolete
  // A refused correction leaves the earlier version, if one was still waiting.
  if (phase === 'refused') { write(waiting?.prev ? [...others, waiting.prev] : others); return; }
  write([...others, { at: now, payload: rest }]);
  void (running ?? Promise.resolve()).then(flushOutbox);
}

if (typeof window !== 'undefined') {
  onApplicationAttempt(mirrorToCrm);
  setTimeout(() => { if (readOutbox().length) void flushOutbox(); }, 3000);
}
