// The site's own queue on a real SQL engine: PGlite by default, a real Postgres server with LEAD_QUEUE_TEST_URL. The CRM and Google are mocks.
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import pg from 'pg';

const js = async (rel, replace = (s) => s) => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(replace(await readFile(new URL(rel, import.meta.url), 'utf8')), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText).toString('base64')}`;
const crmLead = await js('../src/server/crmLead.ts');
const targets = await js('../src/server/sheetTargets.ts');
const { handleLead, handleQueueJob } = await import(await js('../src/server/lead.ts', (s) => s.replace("'./crmLead.js'", JSON.stringify(crmLead)).replace("'./sheetTargets.js'", JSON.stringify(targets))));
const { LeadStore } = await import(await js('../src/server/leadStore.ts'));
const { sheetTarget } = await import(targets);

const URL_ = process.env.LEAD_QUEUE_TEST_URL;
let db; let close;
if (URL_) { const pool = new pg.Pool({ connectionString: URL_, max: 8 }); db = pool; close = () => pool.end(); }
else { const { PGlite } = await import('@electric-sql/pglite'); const lite = await PGlite.create(); db = lite; close = () => lite.close(); }
after(() => close());

const env = { CRM_LEADS_URL: 'https://crm.test/leads/x', CRM_LEADS_SECRET: 'secret-1', CRON_SECRET: 'cron-secret' };
const google = sheetTarget('', {});
let clock; let crm; let sheet; let calls; let leads; let rows; let seq = 0;
const store = () => new LeadStore(db, () => clock); // a new instance each time = another server, or the same one after a restart
const json = (x, status = 200) => Response.json(x, { status });
const net = async (url, init) => {
  const body = JSON.parse(init.body);
  calls.push({ to: url === env.CRM_LEADS_URL ? 'crm' : url === google ? 'google' : url, body });
  const mode = url === env.CRM_LEADS_URL ? crm : sheet;
  if (mode === 'down') throw new TypeError('down');
  if (typeof mode === 'function') return mode(body);
  if (url === env.CRM_LEADS_URL) {
    leads.set(body.submissionId, body);
    if (body.sheet) rows.set(body.submissionId, body.sheet.payload); // the real CRM writes the row itself
  } else rows.set(body.submissionId, body);
  if (mode === 'lost') throw new TypeError('lost answer');
  return url === env.CRM_LEADS_URL ? json({ ok: true, submissionId: body.submissionId }) : json({ ok: true, saved: true, submissionId: body.submissionId, fingerprint: body.fingerprint });
};
const app = (over = {}) => ({ formType: 'qurilish', submissionId: `QR-TEST${String(++seq).padStart(4, '0')}-DEF4567890`, name: 'Ali', phone: '+998 90 111 22 33', company: 'Qurilish', fingerprint: 'fp-1', token: 'pub', sentAt: String(clock), submittedAt: new Date(clock).toISOString(), hp: '', elapsed: '9000', ...over });
const req = (p, ip = '1.2.3.4') => new Request('https://www.fazodigital.uz/api/lead', { method: 'POST', headers: { origin: 'https://www.fazodigital.uz', host: 'www.fazodigital.uz', 'x-forwarded-for': ip }, body: JSON.stringify(p) });
const later = [];
const send = async (p, ip) => { const r = await handleLead(req(p, ip), env, { store: store(), fetch: net, after: (w) => later.push(w) }); return { status: r.status, ...(await r.json()) }; };
const settle = async () => { while (later.length) await later.pop(); };
const job = async (secret = env.CRON_SECRET, e = env) => { const r = await handleQueueJob(new Request('https://x/api/lead-queue', { headers: { authorization: `Bearer ${secret}` } }), e, { store: store(), fetch: net }); return { status: r.status, ...(await r.json()) }; };
const row = async (id) => (await db.query('select * from site_lead_queue where submission_id = $1', [id])).rows[0];
const to = (id, where) => calls.filter((c) => c.to === where && c.body.submissionId === id);

beforeEach(async () => {
  clock = Date.parse('2026-12-24T06:00:00Z'); crm = 'ok'; sheet = 'ok'; calls = []; leads = new Map(); rows = new Map();
  await db.query('drop table if exists site_lead_queue');
});

test('the first application creates the table; success is said only after the row is stored', async () => {
  const p = app();
  const r = await send(p);
  assert.deepEqual([r.status, r.ok, r.saved, r.stored, r.fingerprint, r.duplicate], [200, true, true, true, 'fp-1', false]);
  await settle();
  assert.equal(leads.get(p.submissionId).phone, p.phone);
  const done = await row(p.submissionId);
  assert.deepEqual([done.status, done.payload, done.client], ['done', null, null]); // contact data is gone at once
  const broken = { put: async () => { throw new Error('db down'); } };
  crm = 'down'; sheet = 'down';
  assert.equal((await handleLead(req(app()), env, { store: broken, fetch: net })).status, 502); // nowhere stored → no success
});

test('CRM and Google both down: stored, retried by the server alone, delivered once when they are back', async () => {
  crm = 'down'; sheet = 'down';
  const p = app();
  assert.equal((await send(p)).saved, true);
  await settle();
  assert.deepEqual([(await row(p.submissionId)).status, (await row(p.submissionId)).payload.phone], ['pending', p.phone]);
  assert.equal((await job()).delivered, 0); // not due yet
  assert.equal(to(p.submissionId, 'crm').length, 1);
  for (let i = 0; i < 12; i++) { clock += 7 * 3600_000; await job(); } // 3.5 days of outage
  const waiting = await job();
  assert.deepEqual([waiting.waiting, leads.size, rows.size], [1, 0, 0]);
  assert.ok(waiting.oldestMinutes > 5000 && waiting.lastError.includes('CRM javob bermadi'));
  assert.ok(!JSON.stringify(waiting).includes('998'));
  crm = 'ok'; sheet = 'ok'; clock += 7 * 3600_000;
  const back = await job();
  assert.deepEqual([back.delivered, back.waiting, leads.size, rows.size], [1, 0, 1, 1]);
  clock += 7 * 3600_000; const n = calls.length; await job(); assert.equal(calls.length, n);
});

test('the very first applications arrive together on an empty database: each is stored, none falls back', async () => {
  for (let i = 0; i < 5; i++) {
    await db.query('drop table if exists site_lead_queue');
    const kept = await Promise.all(Array.from({ length: 12 }, (_, k) => store().put(app(), `c${k}`)));
    assert.ok(kept.every((k) => k.fresh));
    assert.equal(Number((await db.query('select count(*)::int n from site_lead_queue')).rows[0].n), 12);
  }
});

test('undelivered applications are never cleaned, delivered ones leave after 30 days', async () => {
  crm = 'down'; sheet = 'down';
  const stuck = app(); await send(stuck); await settle();
  crm = 'ok'; const fine = app(); await send(fine); await settle();
  crm = 'down'; clock += 45 * 86400_000; await job();
  assert.equal(await row(fine.submissionId), undefined);
  assert.equal((await row(stuck.submissionId)).payload.phone, stuck.phone);
  crm = 'ok'; clock += 7 * 3600_000; await job();
  assert.ok(leads.has(stuck.submissionId));
});

test('only the CRM is down: the sheet is written now, and the CRM later gets the lead without the sheet part', async () => {
  crm = 'down';
  const p = app(); await send(p); await settle();
  assert.equal(rows.size, 1);
  crm = 'ok'; clock += 3600_000; await job();
  assert.equal('sheet' in to(p.submissionId, 'crm').at(-1).body, false);
  assert.equal(to(p.submissionId, 'google').length, 1);
  assert.equal((await row(p.submissionId)).status, 'done');
});

test('a refusal, a foreign answer or a lost answer is not delivery', async () => {
  for (const bad of [() => json({}, 500), () => json({ error: 'x' }, 429), () => json({ error: 'x' }, 401), () => json({ ok: true, submissionId: 'QR-OTHER1-XXXXXXXXXX' }), 'lost']) {
    crm = bad; sheet = () => json({ ok: false, error: 'rate_limited' });
    const p = app(); await send(p); await settle();
    assert.equal((await row(p.submissionId)).status, 'pending');
  }
  crm = 'down'; sheet = (b) => json({ ok: true, saved: true, submissionId: b.submissionId, fingerprint: 'boshqa' });
  const p = app(); await send(p); await settle();
  assert.equal((await row(p.submissionId)).sheet_revision, 0);
});

test('the page is closed right after the click: a real HTTP request whose client disappears is stored and delivered', async () => {
  const p = app(); let answered;
  const finished = new Promise((r) => { answered = r; });
  const server = createServer(async (q, s) => {
    const parts = []; for await (const x of q) parts.push(x);
    await new Promise((r) => setTimeout(r, 50)); // the browser is gone by now
    const res = await handleLead(new Request(`http://${q.headers.host}/api/lead`, { method: 'POST', headers: q.headers, body: Buffer.concat(parts) }), env, { store: store(), fetch: net, after: (w) => later.push(w) });
    s.end(await res.text()); answered(q.destroyed || s.destroyed || s.socket?.destroyed);
  }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address(); const body = JSON.stringify(p);
  await new Promise((resolve) => { const c = httpRequest({ port, host: '127.0.0.1', path: '/api/lead', method: 'POST', headers: { origin: `http://127.0.0.1:${port}`, 'content-length': Buffer.byteLength(body) } }); c.on('error', () => {}); c.end(body, () => setTimeout(() => { c.destroy(); resolve(); }, 20)); });
  await finished; await settle(); server.close();
  assert.equal(leads.get(p.submissionId)?.phone, p.phone);
});

test('the server restarts in the middle of a delivery: another instance finishes it after the lease, never beside it', async () => {
  crm = 'down'; sheet = 'down';
  const p = app(); await send(p); await settle();
  crm = 'ok'; clock += 3600_000;
  const dead = await store().claim(); // this process stops here for ever
  assert.equal(dead.submission_id, p.submissionId);
  assert.equal((await job()).delivered, 0);
  clock += 91_000;
  assert.equal((await job()).delivered, 1);
  // The dead one wakes up: its lease is not valid any more, so it changes nothing.
  await store().retryLater(dead, 'uyg‘ondi'); assert.equal(await store().done(dead), false);
  assert.equal((await row(p.submissionId)).status, 'done');
  assert.equal(to(p.submissionId, 'crm').length, 2); // the outage attempt + one delivery
});

test('ten servers at once: one worker per application, one lead; ten equal requests make one row', async () => {
  const p = app();
  const got = await Promise.all(Array.from({ length: 10 }, () => send(p)));
  assert.ok(got.every((g) => g.status === 200 && g.saved));
  assert.equal(got.filter((g) => !g.duplicate).length, 1);
  await settle();
  assert.equal(to(p.submissionId, 'crm').length, 1);
  crm = 'down'; sheet = 'down';
  const many = Array.from({ length: 12 }, () => app()); await Promise.all(many.map((m, i) => send(m, `10.0.0.${i}`))); await settle();
  crm = async (b) => { await new Promise((r) => setTimeout(r, 5)); leads.set(b.submissionId, b); return json({ ok: true, submissionId: b.submissionId }); };
  clock += 3600_000; calls = [];
  const jobs = await Promise.all(Array.from({ length: 5 }, () => job()));
  assert.equal(jobs.reduce((a, j) => a + j.delivered, 0), 12);
  for (const m of many) assert.equal(to(m.submissionId, 'crm').length, 1);
});

test('a correction during a delivery: the older worker cannot finish the newer version, the newer one goes right after it', async () => {
  let free; const wait = new Promise((r) => { free = r; });
  crm = async (b) => { if (b.name === 'Eski') await wait; leads.set(b.submissionId, b); return json({ ok: true, submissionId: b.submissionId }); };
  const old = app({ name: 'Eski' }); await send(old);
  while (!to(old.submissionId, 'crm').length) await new Promise((r) => setTimeout(r, 5));
  clock += 1000;
  const fixed = await send({ ...old, name: 'Yangi', fingerprint: 'fp-2', sentAt: String(clock) });
  assert.deepEqual([fixed.saved, fixed.updated, fixed.fingerprint], [true, true, 'fp-2']);
  await job();
  assert.equal(to(old.submissionId, 'crm').length, 1); // nothing runs beside the first
  free(); await settle(); clock += 1000; await job();
  assert.deepEqual(to(old.submissionId, 'crm').map((c) => c.body.name), ['Eski', 'Yangi']);
  assert.equal(leads.get(old.submissionId).name, 'Yangi');
  assert.deepEqual([(await row(old.submissionId)).status, (await row(old.submissionId)).revision], ['done', 2]);
});

test('an older copy that arrives late changes nothing, and the answer proves the newer data', async () => {
  crm = 'down'; sheet = 'down';
  const p = app({ name: 'Yangi', fingerprint: 'fp-2' }); await send(p);
  const late = await send({ ...p, name: 'Eski', fingerprint: 'fp-1', sentAt: String(clock - 5000) });
  assert.deepEqual([late.fingerprint, late.updated], ['fp-2', false]);
  assert.equal((await row(p.submissionId)).payload.name, 'Yangi');
  await settle();
});

test('the address comes from the server settings per form; a request cannot choose it', async () => {
  crm = 'down';
  for (const [formType, prefix] of [['', 'SA'], ['avtosalon', 'AV'], ['qurilish', 'QR'], ['ishlab_chiqarish', 'IC'], ['card', 'FC']]) {
    calls = [];
    const p = app({ formType, submissionId: `${prefix}-FORM0001-DEF4567890`, endpoint: 'https://evil.test/exec' });
    await send(p); await settle();
    const other = calls.map((c) => c.to).filter((x) => !['crm', 'google'].includes(x));
    assert.deepEqual(other, formType === 'card' ? [sheetTarget('card', {})] : []);
    assert.ok(!JSON.stringify(calls).includes('evil.test'));
  }
  assert.equal(sheetTarget('boshqa', {}), null); assert.equal(sheetTarget('__proto__', {}), null);
  for (const u of ['http://script.google.com/macros/s/AKfycbzBvnC8i5tglLCg7ZX2/exec', 'https://script.google.com.evil.uz/macros/s/AKfycbzBvnC8i5tglLCg7ZX2/exec', 'https://script.google.com/macros/s/AKfycbzBvnC8i5tglLCg7ZX2/exec?x=1']) assert.equal(sheetTarget('', { VITE_APPLICATION_ENDPOINT: u }), null);
  // The browser and the server name the same receivers.
  const [a, b] = await Promise.all(['submit', 'submitCard'].map((f) => readFile(new URL(`../src/lib/${f}.ts`, import.meta.url), 'utf8')));
  assert.ok(a.includes(sheetTarget('', {})) && b.includes(sheetTarget('card', {})));
});

test('limits and the job: a flood from one visitor is refused before storing, a wrong key opens nothing', async () => {
  crm = 'down'; sheet = 'down';
  const codes = []; for (let i = 0; i < 31; i++) codes.push((await send(app(), '9.9.9.9')).status);
  assert.deepEqual([codes.filter((c) => c === 200).length, codes.at(-1)], [30, 429]);
  assert.equal((await send(app(), '8.8.8.8')).status, 200);
  await settle();
  assert.equal((await job('xato')).status, 401);
  assert.equal((await job('', { ...env, CRON_SECRET: '' })).status, 503);
});

test('without the CRM settings the queue still delivers to Google', async () => {
  const only = { CRON_SECRET: 'x' }; const p = app(); sheet = 'down';
  await handleLead(req(p), only, { store: store(), fetch: net });
  sheet = 'ok'; clock += 3600_000;
  assert.equal((await job('x', only)).delivered, 1);
  assert.deepEqual([rows.has(p.submissionId), to(p.submissionId, 'crm').length], [true, 0]);
});
