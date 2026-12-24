// Sayt arizalari → FAZO CRM. Brauzer oddiy ariza yuboradi, imzoni faqat shu server qo‘yadi.
// Maxfiy kalit (CRM_LEADS_SECRET) brauzerga hech qachon chiqmaydi. Google Sheets yo‘li bundan mustaqil.

export interface CrmEnv {
  CRM_LEADS_URL?: string; // CRM → Lidlar → Manbalar → "Sayt arizalari" bergan manzil
  CRM_LEADS_SECRET?: string; // o‘sha yerda bir marta ko‘rinadigan kalit
}

export type Flat = Record<string, string>;

/** formType → ariza ID prefiksi va CRM’da ko‘rinadigan xizmat nomi. */
const FORMS: Record<string, { prefix: string; service: string }> = {
  '': { prefix: 'SA', service: 'Umumiy ariza' },
  card: { prefix: 'FC', service: 'Raqamli vizitka (/card)' },
  avtosalon: { prefix: 'AV', service: 'Avtosalonlar' },
  qurilish: { prefix: 'QR', service: 'Qurilish kompaniyalari' },
  ishlab_chiqarish: { prefix: 'IC', service: 'Ishlab chiqaruvchilar' },
};

const LABELS: Record<string, string> = {
  company: 'Kompaniya', business: 'Biznes', dealer: 'Avtosalon nomi', product: 'Mahsulot', industry: 'Soha', region: 'Hudud',
  website: 'Sayt', link: 'Havola', instagram: 'Instagram', telegram: 'Telegram', contact: 'Aloqa', position: 'Lavozim',
  service: 'Xizmat', priceFit: 'Narx mosligi', need: 'Nima kerak', experience: 'Reklama tajribasi', currentSpend: 'Hozirgi reklama xarajati', readyBudget: 'Tayyor budjet',
  revenue: 'Oylik daromad', spend: 'Reklama xarajati', budget: 'Budjet', channel: 'Sotuv kanali', stage: 'Loyiha bosqichi',
  problem: 'Asosiy muammo', problemDetail: 'Muammo — izoh', problemOther: 'Muammo — izoh', objective: 'Maqsad', decision: 'Qaror qabul qiluvchi',
  carTypes: 'Avtomobil turi', branches: 'Filiallar soni', stock: 'Ombordagi avtomobillar', marketingOwner: 'Marketing kimda', targetStatus: 'Target holati',
  monthlyLeads: 'Oylik murojaatlar', monthlySales: 'Oylik sotuvlar', salesStaff: 'Sotuv xodimlari soni', rop: 'ROP mavjudligi', crm: 'CRM holati',
  leadSystem: 'Lid yuritish tizimi', goals: 'Kutilayotgan natijalar', goalsOther: 'Boshqa natija', contactTime: 'Qulay aloqa vaqti', lang: 'Til',
};
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'] as const;
const MIN_FILL_MS = 2000;
const MAX_BODY = 16_000;

export const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function hmac(secret: string, text: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
  return Array.from(mac, (x) => x.toString(16).padStart(2, '0')).join('');
}

const isPhone = (v: string) => /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 9;

/** Forma maydonlari → CRM kutgan ko‘rinish. Taxmin qilinmaydi: noma’lum maydon yuborilmaydi. */
export function toCrmLead(p: Flat) {
  const form = Object.prototype.hasOwnProperty.call(FORMS, p.formType ?? '') ? FORMS[p.formType ?? ''] : undefined;
  if (!form) return null;
  const id = p.submissionId ?? '';
  if (!new RegExp(`^(TEST|${form.prefix})-[A-Z0-9]{4,14}-[A-Z0-9]{4,14}$`).test(id)) return null;
  const phone = p.phone || (isPhone(p.contact ?? '') ? p.contact : '');
  return {
    submissionId: id,
    form: p.formType || 'umumiy',
    service: p.service?.trim().slice(0, 120) || form.service,
    name: p.name?.trim() || undefined,
    phone: phone || undefined,
    submittedAt: Number.isNaN(Date.parse(p.submittedAt ?? '')) ? undefined : new Date(p.submittedAt).toISOString(),
    sentAt: Number(p.sentAt) > 0 ? Math.round(Number(p.sentAt)) : undefined,
    landingUrl: p.page || undefined,
    referrer: p.referrer || undefined,
    utm: Object.fromEntries(UTM.filter((k) => p[k]).map((k) => [k, p[k]])),
    answers: Object.keys(LABELS).filter((k) => p[k]?.trim() && p[k].trim() !== '—' && !(p.formVersion === '2' && ['problemDetail', 'contact'].includes(k))).map((k) => ({ key: k, question: LABELS[k], value: p[k].trim().slice(0, 3000) })),
    ...(id.startsWith('TEST-') ? { test: true } : {}),
  };
}

/** So‘rov shu saytning o‘z sahifasidan kelgani (Origin sarlavhasini sahifa skripti o‘zgartira olmaydi). */
function sameSite(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host);
  } catch {
    return false;
  }
}

/** Umumiy tekshiruv: shu saytdan kelganmi, hajmi, JSON, spam. Xato bo‘lsa tayyor javob qaytaradi. */
export async function checkApplication(request: Request): Promise<Flat | Response> {
  if (!sameSite(request)) return json(403, { ok: false, error: 'origin' });
  const text = await request.text();
  if (text.length > MAX_BODY) return json(413, { ok: false, error: 'too_large' });
  let p: Flat;
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    p = Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === 'string')) as Flat;
  } catch {
    return json(400, { ok: false, error: 'bad_json' });
  }
  if (p.hp || !(Number(p.elapsed) >= MIN_FILL_MS)) return json(400, { ok: false, error: 'spam' });
  return p;
}

/** Tashrifchi belgisi: IP o‘zi hech qayerga yuborilmaydi va saqlanmaydi. */
export async function clientOf(request: Request, secret: string) {
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  return (await hmac(secret, `ip:${ip}`)).slice(0, 32);
}

type Sent = { ok: boolean; status: number; duplicate: boolean; updated: boolean; fingerprint?: string };
/** Imzolab CRM’ga yuboradi. ok = CRM aynan shu ariza ID’sini saqlaganini tasdiqladi; status 0 = javob kelmadi. */
export async function postSigned(client: string, env: CrmEnv, lead: { submissionId: string; [k: string]: unknown }, fetchImpl: typeof fetch, timeoutMs: number): Promise<Sent> {
  const secret = env.CRM_LEADS_SECRET ?? '';
  const body = JSON.stringify(lead);
  const ts = String(Date.now());
  try {
    const res = await fetchImpl(env.CRM_LEADS_URL ?? '', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-fazo-timestamp': ts,
        'x-fazo-signature': `sha256=${await hmac(secret, `${ts}.${body}`)}`,
        'x-fazo-client': client,
      },
      body,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const r = (await res.json().catch(() => null)) as { ok?: boolean; submissionId?: string; duplicate?: boolean; updated?: boolean; fingerprint?: unknown } | null;
    const ok = res.ok && r?.ok === true && r.submissionId === lead.submissionId;
    if (!ok) console.error('[crm lead] not accepted', res.status);
    return { ok, status: res.status, duplicate: r?.duplicate === true, updated: r?.updated === true, ...(typeof r?.fingerprint === 'string' && r.fingerprint ? { fingerprint: r.fingerprint } : {}) };
  } catch {
    console.error('[crm lead] unreachable');
    return { ok: false, status: 0, duplicate: false, updated: false };
  }
}

/**
 * Zaxira yo‘l: faqat jadvalga tushgan arizani CRM’ga keyinroq yetkazish. Javob ma’nosi brauzer navbati uchun:
 *  200 — CRM qabul qildi; 4xx (429 dan tashqari) — qayta yuborish befoyda; 429/5xx — keyinroq qayta yuboriladi.
 */
export async function handleCrmLead(request: Request, env: CrmEnv, fetchImpl: typeof fetch = fetch): Promise<Response> {
  if (!env.CRM_LEADS_URL || !env.CRM_LEADS_SECRET) return json(503, { ok: false, configured: false });
  const p = await checkApplication(request);
  if (p instanceof Response) return p;
  const lead = toCrmLead(p);
  if (!lead) return json(400, { ok: false, error: 'bad_form' });
  const r = await postSigned(await clientOf(request, env.CRM_LEADS_SECRET), env, lead, fetchImpl, 12_000);
  if (r.ok) return json(200, { ok: true, submissionId: lead.submissionId, duplicate: r.duplicate });
  if (r.status === 0) return json(504, { ok: false, error: 'crm_unreachable' });
  // 401 — kalit noto‘g‘ri sozlangan: ariza yo‘qolmasin, brauzer navbatida kutsin.
  return json(r.status === 400 || r.status === 413 ? 422 : r.status === 429 ? 429 : 502, { ok: false, error: 'crm' });
}
