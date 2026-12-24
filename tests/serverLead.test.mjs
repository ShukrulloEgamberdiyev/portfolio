import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const js = async (rel, replace = (s) => s) => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(replace(await readFile(new URL(rel, import.meta.url), 'utf8')), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText).toString('base64')}`;
const crmLead = await js('../src/server/crmLead.ts');
const targets = await js('../src/server/sheetTargets.ts');
const { handleLead: handle } = await import(await js('../src/server/lead.ts', (s) => s.replace("'./crmLead.js'", JSON.stringify(crmLead)).replace("'./sheetTargets.js'", JSON.stringify(targets))));
/** This file: the site WITHOUT its own queue (not set up, or its database is down). The queue itself: leadQueue.test.mjs. */
const handleLead = (r, e, fetch) => handle(r, e, { fetch });

const env = { CRM_LEADS_URL: 'https://crm.test/crm/api/public/leads/x', CRM_LEADS_SECRET: 'secret-1' };
const { sheetTarget } = await import(targets);
const endpoint = sheetTarget('', {});
const base = { formType: 'qurilish', submissionId: 'QR-ABC123-DEF4567890', name: 'Ali', phone: '+998 90 111 22 33', fingerprint: 'abcd', token: 'pub', submittedAt: '2026-12-24T01:00:00.000Z', hp: '', elapsed: '9000' };
const req = (p, headers = {}) => new Request('https://www.fazodigital.uz/api/lead', { method: 'POST', headers: { origin: 'https://www.fazodigital.uz', host: 'www.fazodigital.uz', ...headers }, body: JSON.stringify(p) });
/** crm / sheet: a function giving the answer, or 'down'. */
const net = (crm, sheet) => { const calls = []; return { calls, fetch: async (url, init) => { calls.push({ url, body: JSON.parse(init.body), headers: init.headers, raw: init.body }); const a = url === endpoint ? sheet : crm; if (a === 'down') throw new TypeError('down'); return a(JSON.parse(init.body)); } }; };
const stored = (b) => Response.json({ ok: true, submissionId: b.submissionId, stored: true, duplicate: false, fingerprint: b.sheet?.payload.fingerprint });
const saved = (b) => Response.json({ ok: true, saved: true, submissionId: b.submissionId, fingerprint: b.fingerprint });

test('server: the CRM stores the application and gets what to write to Sheets; Google is not asked by the site', async () => {
  const n = net(stored, saved);
  const r = await handleLead(req(base), env, n.fetch);
  assert.deepEqual([r.status, await r.json()], [200, { ok: true, saved: true, stored: true, submissionId: base.submissionId, duplicate: false, updated: false, fingerprint: 'abcd' }]);
  assert.deepEqual(n.calls.map((c) => c.url), [env.CRM_LEADS_URL]);
  const [c] = n.calls;
  assert.equal(c.body.sheet.url, endpoint);
  assert.equal(c.body.sheet.payload.phone, base.phone);
  assert.equal(c.headers['x-fazo-signature'], 'sha256=' + createHmac('sha256', env.CRM_LEADS_SECRET).update(`${c.headers['x-fazo-timestamp']}.${c.raw}`).digest('hex'));
});

test('server: the CRM is down, slow or refuses → the application goes straight to Sheets and the answer says so', async () => {
  for (const crm of ['down', () => Response.json({}, { status: 500 }), () => Response.json({ error: 'x' }, { status: 429 }), () => Response.json({ ok: true, submissionId: 'QR-OTHER1-XXXXXXXXXX' })]) {
    const n = net(crm, saved);
    const r = await handleLead(req(base), env, n.fetch);
    assert.deepEqual(await r.json(), { ok: true, saved: true, submissionId: base.submissionId, fingerprint: 'abcd', stored: false });
    assert.equal(n.calls.at(-1).body.submissionId, base.submissionId);
  }
});

test('server: a refusal of the sheet reaches the form with its field; both ways closed is never a success', async () => {
  const refused = await handleLead(req(base), env, net('down', () => Response.json({ ok: false, error: 'invalid', field: 'phone' })).fetch);
  assert.deepEqual(await refused.json(), { ok: false, error: 'invalid', field: 'phone', stored: false });
  for (const sheet of ['down', () => new Response('<html>login</html>')]) assert.equal((await handleLead(req(base), env, net('down', sheet).fetch)).status, 502);
});

test('server: the proof comes from the receiver, never from the request', async () => {
  const older = (b) => Response.json({ ok: true, submissionId: b.submissionId, duplicate: true, fingerprint: 'old-data' });
  assert.equal((await (await handleLead(req(base), env, net(older, saved).fetch)).json()).fingerprint, 'old-data');
  const silent = (b) => Response.json({ ok: true, submissionId: b.submissionId, duplicate: true });
  const r = await (await handleLead(req(base), env, net(silent, saved).fetch)).json();
  assert.deepEqual([r.duplicate, 'fingerprint' in r], [true, false]); // the form then applies its own rule for "no proof"
});

test('server: an address in the request is ignored; only this site, no spam; without settings the old way stays', async () => {
  for (const e of ['https://evil.test/exec', 'https://script.google.com.evil.test/macros/s/AKfycbzBvnC8i5tglLCg7ZX2/exec', 'https://script.google.com/macros/s/AKfycbBegonaSkript0123456789/exec', 'http://169.254.169.254/']) {
    const x = net('down', saved);
    assert.equal((await handleLead(req({ ...base, endpoint: e }), env, x.fetch)).status, 200);
    assert.deepEqual(x.calls.map((c) => c.url), [env.CRM_LEADS_URL, endpoint]);
    assert.equal(x.calls[0].body.sheet.url, endpoint);
    assert.ok(!JSON.stringify(x.calls.map((c) => c.body)).includes(e));
  }
  // A setting that is not an Apps Script address sends nothing anywhere but the CRM.
  const wrong = net('down', saved);
  assert.equal((await handleLead(req(base), { ...env, VITE_APPLICATION_ENDPOINT: 'https://evil.test/exec' }, wrong.fetch)).status, 502);
  assert.deepEqual(wrong.calls.map((c) => c.url), [env.CRM_LEADS_URL]);
  const n = net(stored, saved);
  assert.equal((await handleLead(req(base, { origin: 'https://evil.test' }), env, n.fetch)).status, 403);
  assert.equal((await handleLead(req({ ...base, hp: 'x' }), env, n.fetch)).status, 400);
  assert.equal(n.calls.length, 0);
  const off = await handleLead(req(base), {}, n.fetch);
  assert.deepEqual([off.status, (await off.json()).configured], [503, false]);
});

test('browser: the server is asked first; when it cannot store, Google is asked directly with the same id', async () => {
  const t = await import(await js('../src/lib/applicationTransport.ts', (s) => `${s}\n// server first`));
  globalThis.window = {};
  try {
    const seen = [];
    t.onApplicationAttempt((_p, phase) => seen.push(phase));
    let server; let calls = [];
    globalThis.fetch = async (url, init) => { calls.push([url, JSON.parse(init.body).submissionId, init.keepalive === true]); return url === '/api/lead' ? server() : Response.json({ ok: true, saved: true, submissionId: 'A' }); };
    server = () => Response.json({ ok: true, saved: true, submissionId: 'A', stored: true });
    assert.deepEqual(await t.deliverApplication(endpoint, { submissionId: 'A' }), { ok: true, saved: true, submissionId: 'A' });
    assert.deepEqual([calls, seen], [[['/api/lead', 'A', true]], ['started', 'stored']]);
    server = () => Response.json({ ok: true, saved: true, submissionId: 'A', stored: false });
    seen.length = 0; await t.deliverApplication(endpoint, { submissionId: 'A' });
    assert.deepEqual(seen, ['started', 'sent']); // the CRM copy waits in the browser as well
    for (const bad of [() => Response.json({ ok: false }, { status: 502 }), () => new Response('<html>'), () => { throw new TypeError('offline'); }]) {
      server = bad; calls = [];
      assert.equal((await t.deliverApplication(endpoint, { submissionId: 'A' })).ok, true);
      assert.deepEqual(calls.map((c) => c[0]), ['/api/lead', endpoint]);
    }
    server = () => Response.json({ ok: false, error: 'invalid', field: 'phone', stored: false });
    await assert.rejects(t.deliverApplication(endpoint, { submissionId: 'A' }), (e) => e.code === 'rejected' && e.detail === 'invalid' && e.field === 'phone');
    server = () => Response.json({ ok: false, configured: false }, { status: 503 });
    await t.deliverApplication(endpoint, { submissionId: 'A' }); calls = [];
    await t.deliverApplication(endpoint, { submissionId: 'A' });
    assert.deepEqual(calls.map((c) => c[0]), [endpoint]); // not set up: asked once per visit
  } finally { delete globalThis.window; }
});
