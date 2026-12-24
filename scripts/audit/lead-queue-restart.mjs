// Haqiqiy jarayon bilan sinov: server arizani saqlaydi, kill -9 bilan o‘chiriladi, yangi server navbatni yetkazadi. CRM va Google — soxta.
//   node scripts/audit/lead-queue-restart.mjs postgres://…   (faqat sinov bazasi: site_lead_queue jadvali o‘chiriladi)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'vite';
import pg from 'pg';

const url = process.argv[2];
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(url ?? '')) throw new Error('faqat lokal sinov bazasi');
const db = new pg.Client({ connectionString: url }); await db.connect(); await db.query('drop table if exists site_lead_queue');
let up = false; const leads = [];
const crm = createServer(async (q, s) => { let b = ''; for await (const x of q) b += x; if (!up) return q.socket.destroy(); const p = JSON.parse(b); leads.push(p); s.setHeader('content-type', 'application/json'); s.end(JSON.stringify({ ok: true, submissionId: p.submissionId })); }).listen(0, '127.0.0.1');
await new Promise((r) => crm.once('listening', r));
const dir = await mkdtemp(join(process.cwd(), 'node_modules/.lead-queue-'));
for (const f of ['lead', 'lead-queue']) await build({ logLevel: 'error', configFile: false, publicDir: false, build: { ssr: `api/${f}.ts`, outDir: dir, emptyOutDir: false, rollupOptions: { output: { entryFileNames: `${f}.mjs` } } } });
await writeFile(join(dir, 'run.mjs'), `import {createServer} from 'node:http';const m={'/api/lead':await import('./lead.mjs'),'/api/lead-queue':await import('./lead-queue.mjs')};
const s=createServer(async(q,r)=>{const b=[];for await(const x of q)b.push(x);const f=m[q.url][q.method];const a=await f(new Request('http://'+q.headers.host+q.url,{method:q.method,headers:q.headers,...(q.method==='POST'?{body:Buffer.concat(b)}:{})}));r.statusCode=a.status;r.end(await a.text())}).listen(0,'127.0.0.1',()=>console.log('PORT',s.address().port));`);
const start = () => new Promise((resolve) => {
  const env = { ...process.env, LEAD_QUEUE_DATABASE_URL: url, CRON_SECRET: 'k', CRM_LEADS_URL: `http://127.0.0.1:${crm.address().port}/x`, CRM_LEADS_SECRET: 's', VITE_APPLICATION_ENDPOINT: 'yo‘q' };
  const p = spawn(process.execPath, [join(dir, 'run.mjs')], { env, stdio: ['ignore', 'pipe', 'inherit'] });
  p.stdout.on('data', (d) => { const m = /PORT (\d+)/.exec(d); if (m) resolve({ p, at: `http://127.0.0.1:${m[1]}` }); });
});
const app = { formType: 'qurilish', submissionId: 'QR-RESTART1-DEF4567890', name: 'Sinov', phone: '+998 90 111 22 33', fingerprint: 'x', hp: '', elapsed: '9000', sentAt: String(Date.now()) };
const one = await start();
const r = await (await fetch(`${one.at}/api/lead`, { method: 'POST', headers: { origin: one.at }, body: JSON.stringify(app) })).json();
assert.deepEqual([r.saved, r.stored], [true, true]);
one.p.kill('SIGKILL'); await new Promise((x) => one.p.once('exit', x));
assert.equal((await db.query("select payload->>'phone' p from site_lead_queue where status = 'pending'")).rows[0].p, app.phone);
up = true; await db.query("update site_lead_queue set next_at = now(), lease_until = least(lease_until, now())"); // vaqtni kutmaslik uchun
const two = await start();
const job = await (await fetch(`${two.at}/api/lead-queue`, { headers: { authorization: 'Bearer k' } })).json();
assert.deepEqual([job.delivered, job.waiting, leads.length, leads[0].phone], [1, 0, 1, app.phone]);
two.p.kill(); crm.close(); await db.end();
await (await import('node:fs/promises')).rm(dir, { recursive: true });
console.log('ok: saqlandi → kill -9 → yangi server yetkazdi (1 lid)');
