// Bitta ariza — bitta so‘rov. Brauzer faqat shu manzilga yuboradi, qolganini server qiladi:
//   1) CRM arizani o‘z bazasiga yozadi va Google jadvalga o‘zi yetkazadi (xato bo‘lsa qayta-qayta);
//   2) CRM javob bermasa, ariza shu yerdan to‘g‘ridan-to‘g‘ri jadvalga yoziladi, CRM uni solishtirishda topib oladi.
// Ikkalasi ham bo‘lmasa muvaffaqiyat ko‘rsatilmaydi: brauzer o‘zi urinadi va javoblar saqlanib qoladi.
import { checkApplication, json, postSigned, toCrmLead, type CrmEnv, type Flat } from './crmLead.js';

/** Faqat Google Apps Script web app manzili: bu funksiya orqali boshqa joyga so‘rov yuborib bo‘lmaydi. */
const SCRIPT = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,120}\/exec$/;

export async function handleLead(request: Request, env: CrmEnv, fetchImpl: typeof fetch = fetch): Promise<Response> {
  // Kalit kiritilmagan: sayt avvalgidek ishlayveradi (brauzer → jadval).
  if (!env.CRM_LEADS_URL || !env.CRM_LEADS_SECRET) return json(503, { ok: false, configured: false });
  const read = await checkApplication(request);
  if (read instanceof Response) return read;
  const { endpoint, ...p } = read;
  if (!SCRIPT.test(endpoint ?? '')) return json(400, { ok: false, error: 'bad_endpoint' });
  const lead = toCrmLead(p);
  if (!lead) return json(400, { ok: false, error: 'bad_form' });

  const crm = await postSigned(request, env, { ...lead, sheet: { url: endpoint, payload: p } }, fetchImpl, 8_000);
  if (crm.ok) {
    // `fingerprint`: CRM aynan shu ma’lumotni saqladi — landing formalari shuni tekshiradi.
    return json(200, { ok: true, saved: true, submissionId: lead.submissionId, duplicate: crm.duplicate, updated: crm.updated, ...(p.fingerprint ? { fingerprint: p.fingerprint } : {}), crm: true });
  }
  try {
    const res = await fetchImpl(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p), signal: AbortSignal.timeout(22_000) });
    const r = (await res.json()) as Record<string, unknown> | null;
    if (res.ok && r && typeof r === 'object') return json(200, { ...r, crm: false });
  } catch {
    console.error('[lead] sheet unreachable');
  }
  return json(502, { ok: false, error: 'unavailable' });
}

export type { Flat };
