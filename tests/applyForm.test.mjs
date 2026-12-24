import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { createServer } from 'vite';

let vite; let form; let site; let dicts; let submit; let track;
before(async () => {
  vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  [form, site, submit, track] = await Promise.all(['/src/lib/applyForm.ts', '/src/data/site.ts', '/src/lib/submit.ts', '/src/lib/tracking.ts'].map((m) => vite.ssrLoadModule(m)));
  dicts = Object.fromEntries(await Promise.all(['uz', 'ru', 'en'].map(async (l) => [l, (await vite.ssrLoadModule(`/src/i18n/${l}.ts`))[l]])));
});
after(() => vite.close());

const full = { service: 'targeting', priceFit: 'yes', industry: 'furniture', region: '11', name: 'Test', phone: '901234567', contactTime: 'morning' };

test('prices are the confirmed ones and are written in one place only', async () => {
  assert.deepEqual(site.SERVICES.map((s) => [s.id, s.price, s.nationwide]), [['targeting', 200, true], ['smm-targeting', 1000, false], ['full-marketing', 2000, false]]);
  for (const l of ['uz', 'ru', 'en']) {
    const copy = await readFile(new URL(`../src/i18n/${l}.ts`, import.meta.url), 'utf8');
    assert.doesNotMatch(copy, /\$\s?\d/, `${l}: a price in the copy can contradict the service prices`);
    assert.equal(dicts[l].services.items.length, site.SERVICES.length);
    assert.equal(dicts[l].apply.regions.length, 14);
    for (const k of ['priceFits', 'industries', 'contactTimes']) assert.deepEqual(dicts[l].apply[k].map((o) => o.value), dicts.uz.apply[k].map((o) => o.value), `${l}.${k}`);
  }
});

test('every step asks only for what it needs', () => {
  assert.deepEqual(form.missing(0, {}), ['service']);
  assert.deepEqual(form.missing(0, { service: 'targeting' }), ['priceFit']);
  assert.deepEqual(form.missing(1, { service: 'targeting' }), ['industry', 'region']);
  assert.deepEqual(form.missing(2, {}), ['name', 'phone', 'contactTime']);
  for (const s of [0, 1, 2]) assert.deepEqual(form.missing(s, full), []);
  assert.deepEqual(form.missing(2, { ...full, phone: '90123456' }), ['phone']);
});

test('SMM and Full Marketing are accepted only for Tashkent city and region; Targeting and "not sure" everywhere', () => {
  for (const service of ['smm-targeting', 'full-marketing']) {
    assert.deepEqual(form.missing(1, { ...full, service, region: '11' }), ['region']);
    assert.deepEqual(form.missing(1, { ...full, service, region: 'other' }), ['region']);
    for (const region of ['0', '1']) assert.deepEqual(form.missing(1, { ...full, service, region }), []);
  }
  for (const service of ['targeting', 'unsure']) assert.deepEqual(form.missing(1, { ...full, service }), []);
});

test('a stored draft or a link with unknown values never reaches the application', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(form.cleanDraft({ service: 'gold', priceFit: '<b>', region: '99', industry: 5, name: 7 }))), {});
  assert.equal(form.cleanDraft(null).service, undefined);
  assert.deepEqual({ ...form.cleanDraft(full) }, full);
});

test('both receivers — the one deployed before this form and the current one — store the new application', async () => {
  const payload = submit.buildSitePayload(form.applyFields(full), 'ru', { hp: '', elapsed: 5000 }, 'SA-MUH60GB01-A1B2C3D4E5');
  assert.equal(payload.service, 'Targeting');
  assert.equal(payload.budget, '$200 dan');
  assert.equal(payload.region, 'Samarqand viloyati');
  assert.equal(payload.phone, '+998 90 123 45 67');
  assert.match(payload.problemDetail, /Targeting.*Ha, mos.*Samarqand.*Ertalab/);
  // The receiver that is deployed today checks exactly these keys.
  for (const k of ['name', 'company', 'industry', 'revenue', 'spend', 'budget', 'problem', 'objective', 'decision', 'contact']) assert.ok(payload[k]?.trim(), k);
  const src = await readFile(new URL('../docs/apps-script.gs', import.meta.url), 'utf8');
  const ctx = vm.createContext({ console });
  vm.runInContext(src, ctx);
  for (const k of vm.runInContext('SITE_REQUIRED_V2.concat(SITE_REQUIRED)', ctx)) assert.ok(payload[k]?.trim(), k);
});

test('only the real site reports conversions: previews, localhost and robots do not', () => {
  assert.equal(track.isLiveSite('www.fazodigital.uz'), true);
  assert.equal(track.isLiveSite('fazodigital.uz'), true);
  for (const h of ['localhost', 'portfolio-git-x.vercel.app', 'fazodigital.uz.evil.com', 'xfazodigital.uz']) assert.equal(track.isLiveSite(h), false, h);
  assert.equal(track.isLiveSite('www.fazodigital.uz', true), false);
});
