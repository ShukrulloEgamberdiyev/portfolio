// /apply formasi: node scripts/audit/apply-e2e.cjs http://localhost:4173 ./audit-shots (Playwright + Chrome; Google javobi soxta, haqiqiy ariza ketmaydi)
const {chromium}=require('playwright');const assert=require('assert');const B=process.argv[2];const S=(process.argv[3]||'./audit-shots')+'/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});let mode='ok';const sent=[];
const open=async(w,h,path='/apply',motion='reduce')=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,reducedMotion:motion});
 await c.route(u=>!u.href.startsWith(B),async r=>{const u=r.request().url();if(!u.includes('script.google.com'))return r.abort();const p=JSON.parse(r.request().postData());sent.push(p);if(mode==='down')return r.abort();if(mode==='busy')return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":false,"error":"storage_failed"}'});return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ok:true,saved:true,submissionId:p.submissionId})})});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));await p.goto(B+path,{waitUntil:'load'});await p.waitForTimeout(300);return p};
const vis=async(p,sel)=>p.locator(sel).evaluate((e)=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1});
for(const [w,h] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){mode='ok';sent.length=0;const p=await open(w,h);
 const sub='#ariza-x, form button[type=submit]';
 assert(await vis(p,sub),'next visible at load '+w);
 await p.click('form button[type=submit]');assert(await p.locator('text=Variantlardan birini tanlang').count()>=1);
 assert.equal(await p.locator('form >> text=$200').count(),0,'no price before a choice');
 await p.locator('label',{hasText:'Full Marketing'}).click();await p.waitForTimeout(100);await p.screenshot({path:S+`f1-${w}.png`});
 assert(await p.locator('form >> text=$2,000').isVisible());assert.equal(await p.locator('form >> text=$1,000').count(),0);
 await p.locator('label',{hasText:'Ha, mos'}).click();assert(await vis(p,sub));await p.click(sub);
 await p.locator('label',{hasText:'Mebel'}).click();await p.locator('label',{hasText:'Boshqa viloyat'}).click();await p.screenshot({path:S+`f2-${w}.png`});
 await p.click(sub);assert(await p.locator('text=2/3').isVisible(),'not passed outside Tashkent');
 await p.locator('button',{hasText:'Targeting’ga'}).click();assert(await p.locator('text=1/3').isVisible());assert(await p.locator('form >> text=$200').isVisible());
 await p.locator('label',{hasText:'Avval gaplashib'}).click();await p.click(sub);
 assert(await p.locator('label',{hasText:'Mebel'}).locator('input').isChecked(),'industry kept');
 await p.selectOption('#apply-region',{label:'Samarqand viloyati'});await p.click(sub);
 await p.fill('#apply-name','Test');await p.locator('#apply-phone').pressSequentially('90123456');await p.locator('label',{hasText:'Ertalab'}).click();await p.click(sub);
 assert(await p.locator('text=Raqam to‘liq emas').isVisible());await p.locator('#apply-phone').press('End');await p.locator('#apply-phone').pressSequentially('7');await p.screenshot({path:S+`f3-${w}.png`});
 await p.locator('button',{hasText:'Orqaga'}).click();assert.equal(await p.locator('#apply-region option:checked').innerText(),'Samarqand viloyati');await p.click(sub);assert.equal(await p.inputValue('#apply-phone'),'90 123 45 67');
 await p.reload();await p.waitForTimeout(300);assert.equal(await p.inputValue('#apply-phone'),'90 123 45 67','reload keeps');
 const over=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.equal(over,0);
 if(w===390){mode='down';await p.click(sub);await p.locator('[role=alert]').waitFor({timeout:9000});await p.screenshot({path:S+'f-err.png'});const id=sent.at(-1).submissionId;mode='busy';await p.reload();await p.waitForTimeout(300);await p.click(sub);await p.locator('[role=alert]').waitFor({timeout:9000});assert.equal(sent.at(-1).submissionId,id,'same id after reload');mode='ok'}
 await Promise.all([p.click(sub),p.click(sub,{timeout:500}).catch(()=>{})]);await p.locator('text=Arizangiz qabul qilindi').waitFor({timeout:9000});await p.screenshot({path:S+`f4-${w}.png`});
 const x=sent.at(-1);assert.equal(x.service,'Targeting');assert.equal(x.region,'Samarqand viloyati');if(w!==390)assert.equal(sent.length,1);
 assert.equal(await p.evaluate(()=>sessionStorage.getItem('fazo.apply.v2')),null);assert.deepEqual(p.errs,[]);console.log('ok',w);await p.context().close()}
{const p=await open(390,844,'/apply?xizmat=smm-targeting&utm_source=ig&utm_campaign=t');assert(await p.locator('form >> text=$1,000').isVisible());console.log('ok link');
 await p.locator('label',{hasText:'Hozircha qimmat'}).click();await p.locator('button',{hasText:'Targeting’ni tanlash'}).click();assert(await p.locator('form >> text=$200').isVisible());console.log('ok switch');
 await p.waitForTimeout(150);assert(!p.url().includes('xizmat')&&p.url().includes('utm_campaign=t'));await p.reload();await p.waitForTimeout(300);assert(await p.locator('form >> text=$200').isVisible(),'the later choice survives a reload');assert.equal(await p.locator('form >> text=$1,000').count(),0);console.log('ok link used once')}
{const p=await open(390,844,'/','no-preference');await p.locator('#xizmatlar').scrollIntoViewIfNeeded();assert.equal(await p.locator('#service-targeting').isVisible(),false);await p.locator('#xizmatlar button',{hasText:'SMM + Targeting'}).click();await p.waitForTimeout(200);await p.screenshot({path:S+'svc-390.png'});await p.locator('#service-smm-targeting a').click();await p.waitForTimeout(600);assert(await p.locator('form >> text=$1,000').isVisible());await p.screenshot({path:S+'svc-apply-390.png'});assert.deepEqual(p.errs,[]);console.log('ok home')}
{const p=await open(1440,900,'/');await p.locator('#xizmatlar button',{hasText:'Full Marketing'}).click();await p.locator('#xizmatlar').scrollIntoViewIfNeeded();await p.locator('#xizmatlar').evaluate(e=>e.scrollIntoView());await p.screenshot({path:S+'svc-1440.png'})}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
