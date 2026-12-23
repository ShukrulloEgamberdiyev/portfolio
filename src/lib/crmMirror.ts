import { onApplicationAttempt } from './applicationTransport';

/**
 * Every application also goes to the CRM through /api/crm-lead (this site's own server signs it).
 * Independent of the Google Sheets delivery: the visitor's success or error screen never depends on it.
 * What the CRM has not confirmed yet waits in this browser and is sent again on the next page view, for at
 * most 7 days. The submission id keeps repeats from becoming second leads.
 */
const KEY = 'fazo.crm.outbox';
const TTL_MS = 7 * 86_400_000;
const MAX_ITEMS = 10;
type Item = { at: number; payload: Record<string, string> };

export const readOutbox = (now = Date.now()): Item[] => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]') as Item[];
    return Array.isArray(list) ? list.filter((x) => x?.payload?.submissionId && now - x.at < TTL_MS) : [];
  } catch { return []; }
};
const write = (list: Item[]) => {
  try { if (list.length) localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_ITEMS))); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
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
      const done = await send(item);
      if (done) write(readOutbox().filter((x) => !same(x, item)));
      else break; // the CRM is unreachable: the rest waits too
    }
  })().finally(() => { running = null; });
  return running;
}

export function mirrorToCrm(payload: Record<string, string>) {
  const { token: _token, ...rest } = payload;
  void _token;
  // A corrected application replaces the waiting older version of the same id.
  write([...readOutbox().filter((x) => x.payload.submissionId !== rest.submissionId), { at: Date.now(), payload: rest }]);
  void (running ?? Promise.resolve()).then(flushOutbox);
}

if (typeof window !== 'undefined') {
  onApplicationAttempt(mirrorToCrm);
  setTimeout(() => { if (readOutbox().length) void flushOutbox(); }, 3000);
}
