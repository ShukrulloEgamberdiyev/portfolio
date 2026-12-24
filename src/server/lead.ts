// Bitta ariza — bitta so‘rov. Brauzer faqat /api/lead ga yuboradi, qolganini server qiladi:
//   1) ariza saytning O‘Z bazasiga yoziladi (CRM va Google’dan mustaqil) — shundan keyingina "qabul qilindi" deyiladi;
//   2) javobdan keyin CRM’ga beriladi (CRM lid ochadi va Google jadvalga yozadi); CRM ishlamasa, jadvalga shu yerdan yoziladi;
//   3) ikkalasi ham bo‘lmasa navbat o‘zi qayta uradi: /api/lead-queue har daqiqa, sahifa ochiq turishi shart emas.
// Baza sozlanmagan yoki ishlamay qolsa: avvalgi yo‘l — CRM yoki Google shu so‘rov ichida tasdiqlasagina muvaffaqiyat.
import { checkApplication, clientOf, json, postSigned, toCrmLead, type CrmEnv, type Flat } from './crmLead.js';
import type { LeadStore, Row } from './leadStore.js';
import { sheetTarget, type TargetEnv } from './sheetTargets.js';

export type LeadEnv = CrmEnv & TargetEnv;
type Deps = { store?: LeadStore | null; fetch?: typeof fetch; /** Javobdan keyin ham ishni tugatishga ruxsat (Vercel waitUntil). */ after?: (p: Promise<unknown>) => void };

const hasCrm = (env: CrmEnv) => !!env.CRM_LEADS_URL && !!env.CRM_LEADS_SECRET;
type SheetAnswer = { saved: true; body: Record<string, unknown> } | { saved: false; body: Record<string, unknown> | null };
/** Google’ga yozadi. saved = aynan shu ariza (va shu ma’lumot) tasdiqlandi. */
async function postSheet(url: string, p: Flat, fetchImpl: typeof fetch): Promise<SheetAnswer> {
  try {
    const res = await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p), signal: AbortSignal.timeout(22_000) });
    const r = (await res.json()) as Record<string, unknown> | null;
    if (!res.ok || !r || typeof r !== 'object') return { saved: false, body: null };
    const same = 'saved' in r ? r.saved === true && r.submissionId === p.submissionId : !('status' in r); // eski skript yalang‘och {ok:true} qaytaradi
    const proof = !r.fingerprint || !p.fingerprint || r.fingerprint === p.fingerprint;
    return { saved: r.ok === true && same && proof, body: r };
  } catch {
    console.error('[lead] sheet unreachable');
    return { saved: false, body: null };
  }
}

/** Navbatdagi bitta arizani yetkazadi. true = kerakli joylarning hammasi tasdiqladi. */
export async function deliverRow(store: LeadStore, row: Row, env: LeadEnv, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const p = row.payload;
  const lead = toCrmLead(p);
  const target = sheetTarget(p.formType, env);
  let inSheet = row.sheet_revision === row.revision;
  if (!lead) { await store.retryLater(row, 'forma tanilmadi'); return false; }
  let error = 'CRM sozlanmagan';
  if (hasCrm(env)) {
    // Jadvalga shu yerdan yozilgan bo‘lsa, CRM ikkinchi marta yozmaydi.
    const crm = await postSigned(row.client ?? '', env, { ...lead, ...(inSheet || !target ? {} : { sheet: { url: target, payload: p } }) }, fetchImpl, 10_000);
    if (crm.ok) return store.done(row);
    error = crm.status ? `CRM javobi: ${crm.status}` : 'CRM javob bermadi';
  }
  if (!inSheet && target) {
    const r = await postSheet(target, p, fetchImpl);
    if (r.saved) { inSheet = true; await store.sheetDone(row); }
    else error += r.body?.error ? `; jadval: ${String(r.body.error)}` : '; jadval javob bermadi';
  }
  if (!hasCrm(env) && inSheet) return store.done(row);
  await store.retryLater(row, error);
  return false;
}

/** Aynan shu ariza; oraliqda tuzatilgan bo‘lsa, yangi nusxa ham shu yerning o‘zida ketadi. */
async function deliverOne(store: LeadStore, id: string, env: LeadEnv, fetchImpl: typeof fetch) {
  for (let i = 0; i < 3; i++) {
    const row = await store.claim(id);
    if (!row || await deliverRow(store, row, env, fetchImpl)) return;
    if (row.revision === (await store.revisionOf(id))) return;
  }
}

/** Vaqti kelgan hamma arizalar (daqiqalik vazifa va har yangi arizadan keyin). */
export async function drainQueue(store: LeadStore, env: LeadEnv, fetchImpl: typeof fetch = fetch, limit = 50, ms = 25_000) {
  const until = Date.now() + ms;
  let delivered = 0;
  for (let i = 0; i < limit && Date.now() < until; i++) {
    const row = await store.claim();
    if (!row) break;
    if (await deliverRow(store, row, env, fetchImpl)) delivered++;
  }
  return delivered;
}

export async function handleLead(request: Request, env: LeadEnv, deps: Deps = {}): Promise<Response> {
  const fetchImpl = deps.fetch ?? fetch;
  // Hech narsa sozlanmagan: sayt avvalgidek ishlayveradi (brauzer → jadval).
  if (!deps.store && !hasCrm(env)) return json(503, { ok: false, configured: false });
  const read = await checkApplication(request);
  if (read instanceof Response) return read;
  const { endpoint: _ignored, ...p } = read; // eski ochiq sahifalar hali ham yuboradi
  void _ignored;
  const lead = toCrmLead(p);
  if (!lead) return json(400, { ok: false, error: 'bad_form' });
  const client = await clientOf(request, env.CRM_LEADS_SECRET || 'fazo-site');

  if (deps.store) {
    const store = deps.store;
    const kept = await store.put(p, client).catch(() => { console.error('[lead] own queue unavailable'); return null; });
    if (kept === 'limited') return json(429, { ok: false, error: 'rate_limited' });
    if (kept) {
      const work = (async () => {
        if (kept.status === 'pending') await deliverOne(store, lead.submissionId, env, fetchImpl);
        await drainQueue(store, env, fetchImpl, 5, 10_000);
      })().catch(() => console.error('[lead] delivery postponed'));
      if (deps.after) deps.after(work); else await work;
      // `fingerprint` — so‘rovdan emas, bazada haqiqatan turgan nusxadan.
      return json(200, { ok: true, saved: true, stored: true, submissionId: lead.submissionId, duplicate: !kept.fresh, updated: kept.changed, ...(kept.fingerprint ? { fingerprint: kept.fingerprint } : {}) });
    }
  }

  const target = sheetTarget(p.formType, env);
  if (hasCrm(env)) {
    const crm = await postSigned(client, env, { ...lead, ...(target ? { sheet: { url: target, payload: p } } : {}) }, fetchImpl, 8_000);
    if (crm.ok) return json(200, { ok: true, saved: true, stored: true, submissionId: lead.submissionId, duplicate: crm.duplicate, updated: crm.updated, ...(crm.fingerprint ? { fingerprint: crm.fingerprint } : {}) });
  }
  if (target) {
    const r = await postSheet(target, p, fetchImpl);
    if (r.body) return json(200, { ...r.body, stored: false });
  }
  return json(502, { ok: false, error: 'unavailable' });
}

/** Daqiqalik vazifa: navbatni yuradi, yetkazilganlarni 30 kundan keyin tozalaydi, kontaktsiz holatni qaytaradi. */
export async function handleQueueJob(request: Request, env: LeadEnv & { CRON_SECRET?: string }, deps: Deps = {}): Promise<Response> {
  if (!env.CRON_SECRET || !deps.store) return json(503, { ok: false, configured: false });
  if (!(await sameText(request.headers.get('authorization') ?? '', `Bearer ${env.CRON_SECRET}`))) return json(401, { ok: false });
  try {
    const delivered = await drainQueue(deps.store, env, deps.fetch ?? fetch);
    await deps.store.purge();
    return json(200, { ok: true, delivered, ...(await deps.store.state()) });
  } catch {
    return json(503, { ok: false, error: 'store' });
  }
}
async function sameText(a: string, b: string) {
  const h = async (x: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)));
  const [x, y] = [await h(a), await h(b)];
  return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
}
