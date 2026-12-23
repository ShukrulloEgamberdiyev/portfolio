import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const js = async (rel, replace = (s) => s) => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(replace(await readFile(new URL(rel, import.meta.url), 'utf8')), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText).toString('base64')}`;
const { handleCrmLead, toCrmLead } = await import(await js('../src/server/crmLead.ts'));

const env = { CRM_LEADS_URL: 'https://crm.test/crm/api/public/leads/x', CRM_LEADS_SECRET: 'secret-1' };
const base = { formType: 'avtosalon', submissionId: 'AV-ABC123-DEF4567890', name: 'Ali', phone: '+998901112233', dealer: 'Auto', budget: '$2,000–3,000', utm_source: 'ig', utm_campaign: 'dek', page: 'https://www.fazodigital.uz/avtosalon', submittedAt: '2026-12-24T01:00:00.000Z', hp: '', elapsed: '9000' };
const req = (p, headers = {}) => new Request('https://www.fazodigital.uz/api/crm-lead', { method: 'POST', headers: { origin: 'https://www.fazodigital.uz', host: 'www.fazodigital.uz', 'x-forwarded-for': '1.2.3.4', ...headers }, body: typeof p === 'string' ? p : JSON.stringify(p) });
const crm = (status = 200, answer) => { const calls = []; return { calls, fetch: async (url, init) => { calls.push({ url, ...init }); const b = JSON.parse(init.body); return Response.json(answer ?? { ok: true, submissionId: b.submissionId, duplicate: false }, { status }); } }; };

test('signs the application; the visitor IP and the public form token never leave', async () => {
  const c = crm();
  const r = await handleCrmLead(req({ ...base, token: 'public' }), env, c.fetch);
  assert.equal(r.status, 200);
  const [call] = c.calls;
  assert.equal(call.headers['x-fazo-signature'], 'sha256=' + createHmac('sha256', env.CRM_LEADS_SECRET).update(`${call.headers['x-fazo-timestamp']}.${call.body}`).digest('hex'));
  assert.ok(!JSON.stringify(call).includes('1.2.3.4') && !call.body.includes('public'));
  const lead = JSON.parse(call.body);
  assert.equal(lead.service, 'Avtosalonlar');
  assert.deepEqual(lead.utm, { utm_source: 'ig', utm_campaign: 'dek' });
  assert.deepEqual(lead.answers.find((a) => a.key === 'dealer'), { key: 'dealer', question: 'Avtosalon nomi', value: 'Auto' });
});

test('every form is mapped; an id of another form, an unknown form and a Telegram contact are handled', () => {
  for (const [formType, prefix] of [['', 'SA'], ['card', 'FC'], ['qurilish', 'QR'], ['ishlab_chiqarish', 'IC']]) assert.ok(toCrmLead({ formType, submissionId: `${prefix}-ABC123-DEF4567890`, name: 'x' }));
  assert.equal(toCrmLead({ ...base, formType: 'card' }), null);
  assert.equal(toCrmLead({ ...base, formType: 'boshqa' }), null);
  assert.equal(toCrmLead({ submissionId: 'SA-ABC123-DEF4567890', contact: '@ali_uz' }).phone, undefined);
  assert.equal(toCrmLead({ submissionId: 'SA-ABC123-DEF4567890', contact: '+998 90 111 22 33' }).phone, '+998 90 111 22 33');
  assert.equal(toCrmLead({ ...base, submissionId: 'TEST-ABCD-EFGH' }).test, true);
});

test('spam, foreign origin, oversize and bad JSON never reach the CRM', async () => {
  const c = crm();
  const codes = [];
  for (const r of [req({ ...base, hp: 'bot' }), req({ ...base, elapsed: '100' }), req(base, { origin: 'https://evil.test' }), req('{'), req({ ...base, problem: 'x'.repeat(20000) })]) codes.push((await handleCrmLead(r, env, c.fetch)).status);
  assert.deepEqual(codes, [400, 400, 403, 400, 413]);
  assert.equal(c.calls.length, 0);
});

test('CRM outages, limits and a wrong key are retryable; refused data is not; no settings → configured:false', async () => {
  for (const [crmStatus, expected] of [[500, 502], [503, 502], [401, 502], [429, 429], [400, 422]]) assert.equal((await handleCrmLead(req(base), env, crm(crmStatus, { error: 'x' }).fetch)).status, expected);
  assert.equal((await handleCrmLead(req(base), env, async () => { throw new TypeError('down'); })).status, 504);
  // an answer about another application is not a confirmation
  assert.equal((await handleCrmLead(req(base), env, crm(200, { ok: true, submissionId: 'AV-OTHER1-XXXXXXXXXX' }).fetch)).status, 502);
  const off = await handleCrmLead(req(base), {});
  assert.deepEqual([off.status, (await off.json()).configured], [503, false]);
});

test('browser queue: kept while the CRM is down, sent once it answers, corrected data replaces the waiting one', async () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const transport = await js('../src/lib/applicationTransport.ts');
  const m = await import(await js('../src/lib/crmMirror.ts', (s) => s.replace("'./applicationTransport'", JSON.stringify(transport))));
  let status = 502;
  const sent = [];
  globalThis.fetch = async (_u, init) => { sent.push(JSON.parse(init.body)); return Response.json({ ok: status === 200 }, { status }); };
  m.mirrorToCrm({ submissionId: 'A', name: '1', token: 't' });
  await new Promise((r) => setTimeout(r, 20));
  m.mirrorToCrm({ submissionId: 'A', name: '2', token: 't' });
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(m.readOutbox().map((x) => x.payload), [{ submissionId: 'A', name: '2' }]);
  assert.ok(sent.every((x) => !('token' in x)));
  status = 200;
  await m.flushOutbox();
  assert.equal(m.readOutbox().length, 0);
  assert.equal(sent.at(-1).name, '2');
  assert.equal(m.readOutbox(Date.now() + 8 * 86_400_000).length, 0);
});

test('the transport reports accepted and lost applications, never ones refused as invalid', async () => {
  const t = await import(await js('../src/lib/applicationTransport.ts', (s) => `${s}\n// observer`));
  const seen = [];
  t.onApplicationAttempt((p) => seen.push(p.submissionId));
  globalThis.fetch = async () => Response.json({ ok: true });
  await t.deliverApplication('https://x.test', { submissionId: 'ok' });
  globalThis.fetch = async () => Response.json({ ok: false, error: 'phone' });
  await assert.rejects(t.deliverApplication('https://x.test', { submissionId: 'invalid' }));
  globalThis.fetch = async () => { throw new TypeError('offline'); };
  await assert.rejects(t.deliverApplication('https://x.test', { submissionId: 'lost' }));
  assert.deepEqual(seen, ['ok', 'lost']);
});
