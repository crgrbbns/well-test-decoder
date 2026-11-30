// Checks CTAs+disclosures, event hooks (names only), no value leakage, safety text. BASE env var.
const { chromium } = require('/workspace/sermony-app/node_modules/playwright');
const BASE=(process.env.BASE||'http://localhost:8765').replace(/\/$/,'');
(async()=>{
  const b=await chromium.launch(); const pg=await b.newPage(); const fails=[]; const reqs=[];
  pg.on('request',r=>{ if(!r.url().startsWith(BASE)) reqs.push(r.url()); });
  await pg.addInitScript(()=>{ window.__ev=[]; window.goatcounter={count:o=>window.__ev.push(o)}; });
  await pg.goto(BASE+'/index.html');
  const ok=(c,m)=>{ if(!c) fails.push(m); };
  ok(await pg.locator('.safety').count()>0,'index safety banner');
  await pg.click('#btn-example'); await pg.waitForSelector('#results .res');
  ok(!pg.url().includes('#'),'hash not auto-written: '+pg.url());
  const ctas=await pg.$$eval('#results .cta',els=>els.map(e=>({p:e.querySelector('a[data-partner]').dataset.partner,href:e.querySelector('a[data-partner]').href,disc:!!e.querySelector('.cta-disc')})));
  ok(ctas.some(c=>c.p==='springwell'),'springwell CTA in plan'); ok(ctas.every(c=>c.disc),'disclosure on every CTA');
  ok(await pg.locator('#results .safety').count()===1,'results safety note');
  await pg.fill('#f-arsenic','');  // fill form w/o coliform -> missing tests -> tapscore
  await pg.click('#btn-example');
  await pg.selectOption('#f-coliform',''); await pg.click('button[type=submit]'); await pg.waitForTimeout(300);
  ok(await pg.locator('#results .cta a[data-partner=tapscore]').count()===1,'tapscore CTA when tests missing');
  const allCtas=await pg.$$eval('.cta',els=>els.every(e=>e.querySelector('.cta-disc')));
  ok(allCtas,'every CTA on page has disclosure');
  const [popup]=await Promise.all([pg.context().waitForEvent('page').catch(()=>null), pg.locator('#results .cta a[data-partner=tapscore]').click()]);
  if(popup) await popup.close();
  const ev=await pg.evaluate(()=>window.__ev.map(e=>e.path));
  console.log('events:',ev);
  ok(ev.includes('event/decoder_example')&&ev.includes('event/decoder_run')&&ev.includes('event/outbound_click_tapscore'),'events fired');
  ok(ev.every(p=>/^event\/[a-z_]+$/.test(p)),'event names only');
  const leak=reqs.filter(u=>/arsenic|coliform|nitrate|=1\.8|290/.test(u)); ok(!leak.length,'no value leakage '+leak);
  for(const path of ['/softener.html','/labs.html','/contaminants/iron.html','/contaminants/arsenic.html']){
    await pg.goto(BASE+path); const n=await pg.$$eval('.cta',els=>els.map(e=>e.querySelector('a').dataset.partner+(e.querySelector('.cta-disc')?'+disc':'-NODISC')));
    console.log(path,n); ok(n.length&&n.every(x=>x.endsWith('+disc')),'cta+disc on '+path);
    if(path.includes('arsenic')) ok(!n.some(x=>x.startsWith('springwell')),'no equipment CTA on health page');
  }
  await pg.goto(BASE+'/labs.html'); await pg.selectOption('#state','TX'); ok((await pg.evaluate(()=>window.__ev.map(e=>e.path))).includes('event/lab_state_select'),'lab event');
  for(const path of ['/contact.html','/privacy.html','/disclosure.html']){ const r=await pg.goto(BASE+path); ok(r.status()===200,path); }
  ok((await pg.textContent('main')).includes('regular link only'),'disclosure status');
  console.log('external requests:',[...new Set(reqs)]); console.log(fails.length?'FAIL '+JSON.stringify(fails):'ALL PASS'); await b.close(); process.exit(fails.length?1:0);
})();
