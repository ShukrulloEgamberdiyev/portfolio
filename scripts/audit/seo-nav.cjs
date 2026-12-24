// Sahifadan sahifaga o‘tganda schema.org ma’lumoti yangi sahifaniki bo‘lishi: node scripts/audit/seo-nav.cjs http://localhost:4173
const {chromium}=require('playwright');const assert=require('assert');const B=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();
const ld=()=>p.evaluate(()=>[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>e.textContent));
await p.goto(B+'/insights');const href=await p.locator('main a[href*="/insights/"]').first().getAttribute('href');
const go=async(h)=>{await p.evaluate((x)=>{const a=[...document.querySelectorAll('a')].find(e=>e.getAttribute('href')===x);a.click()},h);await p.waitForTimeout(600)};
await go(href);let x=await ld();assert.equal(x.length,1);assert(x[0].includes('"Article"'),'article data after navigation');
const direct=await b.newPage();await direct.goto(B+href);assert.equal(x[0],await direct.locator('script[type="application/ld+json"]').textContent(),'the same as the served page');
await go('/work');x=await ld();assert.equal(x.length,1);assert(!x[0].includes('"Article"'),'no article data on another page');assert(x[0].includes('/work'));
await p.evaluate(()=>{history.pushState({},'','/yoq-sahifa');dispatchEvent(new PopStateEvent('popstate'))});await p.waitForTimeout(600);assert.equal((await ld()).length,0,'none on a missing page');
console.log('ok structured data follows the page');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
