export type DeliveryResult = { ok: true; duplicate?: boolean; saved?: boolean; submissionId?: string; [k: string]: unknown };

/**
 * Error with a machine-readable reason:
 *   timeout      — no complete answer (headers + body) within the time limit
 *   network      — request never reached / came back from the receiver
 *   http         — non-2xx status
 *   bad_response — body was not the JSON the receiver promises (e.g. an HTML login page)
 *   rejected     — receiver answered {ok:false, error, field?}; `detail` = error, `field` = offending field
 *   config       — no endpoint configured
 */
export class DeliveryError extends Error {
  code: 'timeout' | 'network' | 'http' | 'rejected' | 'config' | 'bad_response';
  detail: string;
  field: string;
  constructor(code: DeliveryError['code'], detail = '', message = `Application failed: ${code}${detail ? ` (${detail})` : ''}`, field = '') {
    super(message);
    this.code = code;
    this.detail = detail;
    this.field = field;
  }
}

/** started = about to be sent; stored = our own server holds it (its queue or the CRM); sent = accepted by Sheets only, or lost on the way; refused = not a valid application. */
export type AttemptPhase = 'started' | 'stored' | 'sent' | 'refused';
type Attempt = (payload: Record<string, string>, phase: AttemptPhase) => void;
let attemptListener: Attempt | null = null;
/** One listener for applications the visitor sends. It hears of each one BEFORE the request, so a closed page loses nothing. */
export function onApplicationAttempt(fn: Attempt | null) { attemptListener = fn; }
const LOST: DeliveryError['code'][] = ['timeout', 'network', 'http', 'bad_response'];
/** Refusals that say nothing about the application: the receiver itself could not store it. */
const OUTAGE = ['busy', 'storage_failed'];

/** This site's own server: it stores the application and does the rest. Longer than its own CRM + Sheets limits. */
const SERVER = '/api/lead';
const SERVER_TIMEOUT_MS = 34_000;

/**
 * The normal way. null = this way is closed (not set up yet, unreachable, or it could store the application nowhere),
 * so the caller asks the receiver directly. `keepalive` lets the request finish when the page is closed right after the click.
 */
async function viaServer(payload: Record<string, string>): Promise<Record<string, unknown> | null> {
  if (typeof window === 'undefined' || closed) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SERVER_TIMEOUT_MS);
  try {
    const res = await fetch(SERVER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true, signal: controller.signal });
    const r = (await res.json()) as Record<string, unknown> | null;
    if (r?.configured === false) closed = true; // not set up: no second question in this visit
    return res.ok && r && typeof r === 'object' && 'ok' in r ? r : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
let closed = false;

/**
 * Success is returned only after the receiver explicitly accepts the application.
 * The time limit covers the whole exchange — request, response headers AND reading/parsing the body —
 * and the timer is cleared on every outcome.
 */
export async function deliverApplication(endpoint: string | undefined, payload: Record<string, string>, timeoutMs = 15000): Promise<DeliveryResult> {
  if (!endpoint?.trim()) throw new DeliveryError('config', '', 'Application endpoint is not configured');

  // The moment of this press: of two versions of one application the later one stands, in whatever order they arrive.
  payload = { ...payload, sentAt: String(Date.now()) };
  attemptListener?.(payload, 'started');
  const own = await viaServer(payload);
  if (own) {
    const { stored, ...r } = own;
    if (r.ok === true) {
      attemptListener?.(payload, stored === true ? 'stored' : 'sent');
      return r as DeliveryResult;
    }
    // The sheet answered through our server: its refusal is as final as a direct one.
    const reason = r.error ? String(r.error) : '';
    attemptListener?.(payload, OUTAGE.includes(reason) ? 'sent' : 'refused');
    throw new DeliveryError('rejected', reason, `Application was not accepted (${reason})`, r.field ? String(r.field) : '');
  }

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new DeliveryError('timeout', '', `Application failed: no complete response within ${timeoutMs} ms`));
    }, timeoutMs);
  });
  timedOut.catch(() => { /* handled via race below */ });

  const exchange = async (): Promise<DeliveryResult> => {
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (error) {
      if (controller.signal.aborted) throw new DeliveryError('timeout', '', `Application failed: ${String(error)}`);
      throw new DeliveryError('network', '', `Application failed: ${String(error)}`);
    }
    if (!response.ok) throw new DeliveryError('http', String(response.status), `Application failed: ${response.status}`);
    let result: unknown;
    try {
      result = await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw new DeliveryError('timeout', '', `Application failed: ${String(error)}`);
      throw new DeliveryError('bad_response', '', `Application failed: invalid response (${String(error)})`);
    }
    if (!result || typeof result !== 'object' || !('ok' in result) || (result as { ok: unknown }).ok !== true) {
      const r = (result && typeof result === 'object' ? result : {}) as { error?: unknown; field?: unknown };
      const reason = r.error ? String(r.error) : '';
      const field = r.field ? String(r.field) : '';
      throw new DeliveryError('rejected', reason, `Application was not accepted${reason ? ` (${reason})` : ''}`, field);
    }
    return result as DeliveryResult;
  };

  try {
    const attempt = exchange();
    attempt.catch(() => { /* a late failure after a timeout is irrelevant */ });
    const result = await Promise.race([attempt, timedOut]);
    attemptListener?.(payload, 'sent');
    return result;
  } catch (error) {
    const refused = error instanceof DeliveryError && !LOST.includes(error.code) && !OUTAGE.includes(error.detail);
    attemptListener?.(payload, refused ? 'refused' : 'sent');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
