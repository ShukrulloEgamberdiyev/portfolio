// Saytning o‘z doimiy navbati (alohida Postgres). CRM va Google bir vaqtda ishlamasa ham ariza shu yerda turadi.
// Har bir amal bitta SQL buyrug‘i: yarim yozilgan holat bo‘lmaydi, ikki server bir vaqtda ishlasa ham bitta ariza bitta qator.
import { createHash, randomUUID } from 'node:crypto';
import type { Flat } from './crmLead.js';

export type Db = { query: (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> };

/** Bo‘sh bazada birinchi arizada o‘zi yaratiladi; qo‘lda migratsiya kerak emas. */
export const SCHEMA = `
create table if not exists site_lead_queue (
  submission_id text primary key,
  payload jsonb,
  hash text not null,
  fingerprint text,
  sent_at bigint not null default 0,
  revision integer not null default 1,
  client text,
  status text not null default 'pending' check (status in ('pending', 'done')),
  sheet_revision integer not null default 0,
  lease uuid,
  lease_until timestamptz,
  attempts integer not null default 0,
  next_at timestamptz not null default now(),
  last_error text,
  received_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists site_lead_queue_due on site_lead_queue (next_at) where status = 'pending';
create index if not exists site_lead_queue_client on site_lead_queue (client, received_at);`;

/** Bitta buyruq va bitta qulf: birinchi arizalar bir vaqtda kelsa, jadvalni bittasi yaratadi, qolganlari kutadi. */
const CREATE = `do $$ begin perform pg_advisory_xact_lock(5820911); ${SCHEMA} end $$`;

export type Row = { submission_id: string; payload: Flat; revision: number; sheet_revision: number; attempts: number; lease: string; client: string | null };
export type Stored = { revision: number; fingerprint: string | null; status: 'pending' | 'done'; fresh: boolean; changed: boolean };

/** Ikki urinishda tabiiy farq qiladigan maydonlar: ular o‘zgargani "tuzatish" emas. */
const VOLATILE = new Set(['elapsed', 'submittedAt', 'sentAt', 'hp', 'token', 'fingerprint', 'page', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'lang', 'endpoint']);
export const contentHash = (p: Flat) => createHash('sha256').update(JSON.stringify(Object.keys(p).filter((k) => !VOLATILE.has(k)).sort().map((k) => [k, p[k]]))).digest('hex').slice(0, 40);

/** Bitta urinish (CRM 10 s + Google 22 s) shundan ancha qisqa: ijara tugasa, oldingi ishchi aniq to‘xtagan. */
const LEASE_SEC = 90;
const KEEP_DAYS = 30;
const PER_CLIENT = { n: 30, min: 10 };

export class LeadStore {
  constructor(private db: Db, private now: () => number = Date.now) {}

  private async q(text: string, params: unknown[] = []) {
    try {
      return (await this.db.query(text, params)).rows;
    } catch (e) {
      if ((e as { code?: string }).code !== '42P01') throw e; // jadval hali yo‘q
      await this.db.query(CREATE);
      return (await this.db.query(text, params)).rows;
    }
  }
  private at(ms = 0) { return new Date(this.now() + ms).toISOString(); }

  /**
   * Arizani saqlaydi va bazada HAQIQATAN nima turganini qaytaradi. Takror — o‘zgarish yo‘q; tuzatish — yangi revision;
   * kechikib kelgan eski nusxa yangisini bosmaydi. Ishchi band bo‘lsa, uning ijarasiga tegilmaydi: tuzatish undan keyin ketadi.
   */
  async put(p: Flat, client: string | null): Promise<Stored | 'limited'> {
    const id = p.submissionId;
    const sent = Math.min(Number(p.sentAt) || 0, this.now());
    const [n] = await this.q(`select count(*) filter (where client = $1 and received_at > $2)::int as n, count(*) filter (where submission_id = $3)::int as known from site_lead_queue where submission_id = $3 or (client = $1 and received_at > $2)`, [client, this.at(-PER_CLIENT.min * 60_000), id]);
    if (client && !Number(n.known) && Number(n.n) >= PER_CLIENT.n) return 'limited';
    const [w] = await this.q(
      `insert into site_lead_queue as t (submission_id, payload, hash, fingerprint, sent_at, client, next_at, received_at) values ($1, $2::text::jsonb, $3, $4, $5, $6, $7, $7)
       on conflict (submission_id) do update set payload = excluded.payload, hash = excluded.hash, fingerprint = excluded.fingerprint, sent_at = excluded.sent_at, revision = t.revision + 1, status = 'pending', attempts = 0, next_at = excluded.next_at, last_error = null, done_at = null
         where t.hash <> excluded.hash and excluded.sent_at >= t.sent_at
       returning revision, fingerprint, status`,
      [id, JSON.stringify(p), contentHash(p), p.fingerprint || null, sent, client, this.at()],
    );
    const [r] = w ? [w] : await this.q('select revision, fingerprint, status from site_lead_queue where submission_id = $1', [id]);
    if (!r) throw new Error('not stored');
    return { revision: Number(r.revision), fingerprint: (r.fingerprint as string) ?? null, status: r.status as Stored['status'], fresh: !!w && Number(r.revision) === 1, changed: !!w && Number(r.revision) > 1 };
  }

  /** Bitta qatorni band qiladi. id berilmasa — vaqti kelganlardan eng eskisini. null = ish yo‘q yoki boshqasi ishlayapti. */
  async claim(id?: string): Promise<Row | null> {
    const pick = id
      ? `select submission_id from site_lead_queue where submission_id = $4 and status = 'pending' and (lease_until is null or lease_until < $2) for update skip locked`
      : `select submission_id from site_lead_queue where status = 'pending' and next_at <= $2 and (lease_until is null or lease_until < $2) order by next_at limit 1 for update skip locked`;
    const [r] = await this.q(`update site_lead_queue set lease = $1, lease_until = $3, attempts = attempts + 1 where submission_id in (${pick}) returning submission_id, payload, revision, sheet_revision, attempts, lease, client`, [randomUUID(), this.at(), this.at(LEASE_SEC * 1000), ...(id ? [id] : [])]);
    return r ? ({ ...r, revision: Number(r.revision), sheet_revision: Number(r.sheet_revision), attempts: Number(r.attempts) } as Row) : null;
  }

  async revisionOf(id: string) {
    const [r] = await this.q('select revision from site_lead_queue where submission_id = $1', [id]);
    return r ? Number(r.revision) : 0;
  }

  /** Google aynan shu nusxani tasdiqladi. */
  sheetDone(r: Row) {
    return this.q('update site_lead_queue set sheet_revision = revision where submission_id = $1 and lease = $2 and revision = $3', [r.submission_id, r.lease, r.revision]);
  }

  /** Yetkazildi: kontakt ma’lumoti darhol o‘chadi, takrorni tanish uchun faqat ID va iz qoladi. false = oraliqda tuzatilgan yoki ijara o‘tgan. */
  async done(r: Row): Promise<boolean> {
    const ok = await this.q(`update site_lead_queue set status = 'done', payload = null, client = null, done_at = $4, last_error = null, lease = null, lease_until = null where submission_id = $1 and lease = $2 and revision = $3 returning 1 as ok`, [r.submission_id, r.lease, r.revision, this.at()]);
    if (!ok.length) await this.release(r);
    return ok.length > 0;
  }

  /** Bo‘lmadi: 1, 2, 4 … daqiqadan keyin, ko‘pi bilan 6 soatda bir. "Oxirgi urinish" yo‘q, yetkazilmagan ariza o‘chirilmaydi. */
  async retryLater(r: Row, error: string) {
    const wait = Math.min(2 ** Math.min(r.attempts - 1, 10), 360) * 60_000;
    const ok = await this.q('update site_lead_queue set next_at = $4, last_error = $5, lease = null, lease_until = null where submission_id = $1 and lease = $2 and revision = $3 returning 1 as ok', [r.submission_id, r.lease, r.revision, this.at(wait), error.slice(0, 200)]);
    if (!ok.length) await this.release(r);
  }

  private release(r: Row) {
    return this.q('update site_lead_queue set lease = null, lease_until = null, next_at = $3 where submission_id = $1 and lease = $2', [r.submission_id, r.lease, this.at()]);
  }

  /** Faqat yetkazilganlar tozalanadi. */
  purge() {
    return this.q(`delete from site_lead_queue where status = 'done' and done_at < $1`, [this.at(-KEEP_DAYS * 86_400_000)]);
  }

  /** Kontaktsiz holat: nechta kutmoqda, eng eskisi qachondan, oxirgi xatolar. */
  async state() {
    const [r] = await this.q(`select count(*)::int as waiting, min(received_at) as oldest, max(attempts)::int as attempts, (array_agg(last_error order by next_at desc) filter (where last_error is not null))[1] as error from site_lead_queue where status = 'pending'`);
    return { waiting: Number(r.waiting), oldestMinutes: r.oldest ? Math.round((this.now() - new Date(r.oldest as string).getTime()) / 60_000) : null, maxAttempts: r.attempts === null ? 0 : Number(r.attempts), lastError: (r.error as string) ?? null };
  }
}
