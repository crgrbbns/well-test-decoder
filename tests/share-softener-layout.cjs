const { chromium } = require('/workspace/everoak/qa/node_modules/playwright');
const BASE=process.env.BASE||'http://localhost:8765'; const fails=[]; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c) fails.push(m);};
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({permissions:['clipboard-read','clipboard-write']}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 // share link round trip
 await pg.goto(BASE+'/index.html'); await pg.fill('#f-nitrate','14.5'); await pg.fill('#f-arsenic','25'); await pg.selectOption('select[name=arsenic__u]','µg/L (ppb)'); await pg.selectOption('#f-coliform','present'); await pg.click('button[type=submit]'); await pg.waitForSelector('#btn-share');
 await pg.click('#btn-share'); await pg.waitForTimeout(300); const link=await pg.evaluate(()=>navigator.clipboard.readText()); console.log('share link:',link); ok(link.includes('#')&&link.includes('nitrate=14.5')&&link.includes('arsenic__u'),'share link has values');
 const pg2=await ctx.newPage(); await pg2.goto(link); await pg2.waitForSelector('#results .res'); const heads=await pg2.$$eval('#results .res h3',e=>e.map(x=>x.textContent)); console.log(heads); ok(heads.some(h=>/Arsenic: Above/.test(h))&&heads.some(h=>/Nitrate.*Above/.test(h))&&heads.some(h=>/coliform bacteria: Present/.test(h)),'share link restores results'); ok(!pg2.url().includes('#'),'hash cleared after restore');
 // softener
 await pg.goto(BASE+'/softener.html'); await pg.fill('#people','4'); await pg.fill('#hard','290'); await pg.fill('#iron','1.8'); await pg.click('#soft-form button'); let t=await pg.textContent('#soft-out'); console.log(t.replace(/\s+/g,' ').slice(0,420));
 ok(/21,743/.test(t)&&/40,000/.test(t),'softener: 290mg/L,1.8 iron,4ppl -> 21,743 / 40k class'); ok(/Iron above 1 ppm/.test(t),'softener iron notice');
 await pg.selectOption('select[name=hu]','gpg'); await pg.fill('#hard','10'); await pg.fill('#iron','0'); await pg.click('#soft-form button'); t=await pg.textContent('#soft-out'); ok(/9,000/.test(t)&&/16,000/.test(t),'softener gpg: 10gpg ->9,000 grains/16k class');
 await pg.fill('#hard','2'); await pg.click('#soft-form button'); t=await pg.textContent('#soft-out'); ok(/soft by USGS/.test(t),'softener soft-water note');
 await pg.fill('#hard',''); await pg.click('#soft-form button'); t=await pg.textContent('#soft-out'); console.log('blank hardness:',t.replace(/\s+/g,' ').slice(0,300));
 await pg.fill('#people','0'); await pg.fill('#hard','20'); await pg.click('#soft-form button'); t=await pg.textContent('#soft-out'); console.log('0 people:',t.replace(/\s+/g,' ').slice(0,300));
 await pg.fill('#people','500'); await pg.click('#soft-form button'); t=await pg.textContent('#soft-out'); console.log('500 people:',t.replace(/\s+/g,' ').slice(150,420));
 await pg.goto(BASE+'/softener.html?gpg=15.2&iron=1'); t=await pg.textContent('#soft-out'); ok(/15\.2/.test(t),'softener prefill from decoder link');
 // layouts
 for(const [n,w,h] of [['mobile',375,812],['tablet',768,1024],['desktop',1366,900]]){ const p=await ctx.newPage(); await p.setViewportSize({width:w,height:h});
  for(const pa of ['index.html','softener.html','labs.html','contaminants/arsenic.html','privacy.html']){ await p.goto(BASE+'/'+pa); if(pa==='index.html'){ await p.click('#btn-example'); await p.waitForTimeout(500);} const sw=await p.evaluate(()=>document.documentElement.scrollWidth); const over=await p.evaluate(w=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>w+1&&!e.closest('table')&&getComputedStyle(e).position!=='fixed'}).slice(0,3).map(e=>e.tagName+'.'+e.className),w); ok(sw<=w&&!over.length,`${n} ${pa} no horizontal overflow (sw=${sw}) ${over}`); if(pa==='index.html') await p.screenshot({path:`/workspace/everoak/qa/${n}-results.png`,fullPage:false}); }
  await p.close(); }
 ok(errs.length===0,'no page errors '+errs); await b.close(); process.exit(fails.length?1:0);})();
