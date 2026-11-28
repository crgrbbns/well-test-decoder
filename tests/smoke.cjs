// Smoke test: node tests/smoke.cjs (needs playwright; BASE env default http://localhost:8765)
const path='/workspace/sermony-app/node_modules/playwright';
const { chromium } = require(process.env.PW || path);
const BASE=process.env.BASE||'http://localhost:8765';
(async()=>{
  const b=await chromium.launch(); const errors=[];
  const p=await b.newPage({viewport:{width:1280,height:900}}); p.on('pageerror',e=>errors.push(e.message)); p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.goto(BASE+'/'); await p.click('#btn-example'); await p.waitForSelector('#results .res');
  const n=await p.$$eval('#results .res',x=>x.length); const health=await p.$$eval('#results .s-health h3',x=>x.map(e=>e.textContent));
  const steps=await p.$$eval('#results ol li strong',x=>x.map(e=>e.textContent));
  console.log('decoder cards',n,'\nhealth:',health,'\nplan:',steps);
  await p.screenshot({path:'/workspace/everoak/screens/decoder-desktop.png',fullPage:true});
  // manual entry + units
  await p.goto(BASE+'/'); await p.fill('#f-lead','8'); await p.selectOption('select[name="lead__u"]','µg/L (ppb)'); await p.fill('#f-nitrate','ND'); await p.click('button[type=submit]');
  console.log('lead 8ppb ->', await p.$eval('#results .res h3',e=>e.textContent));
  // softener
  await p.goto(BASE+'/softener.html?gpg=17&iron=1.8'); await p.waitForSelector('#soft-out table'); console.log('softener:', (await p.$eval('#soft-out',e=>e.innerText)).replace(/\s+/g,' ').slice(0,400));
  // labs
  await p.goto(BASE+'/labs.html'); await p.selectOption('#state','TX'); console.log('labs TX:', (await p.$eval('#lab-out',e=>e.innerText)).replace(/\s+/g,' ').slice(0,250));
  const m=await b.newPage({viewport:{width:390,height:844}}); await m.goto(BASE+'/'); await m.click('#btn-example'); await m.waitForSelector('#results .res'); await m.screenshot({path:'/workspace/everoak/screens/decoder-mobile.png',fullPage:false});
  const ow=await m.evaluate(()=>document.documentElement.scrollWidth); console.log('mobile scrollWidth',ow);
  await m.goto(BASE+'/contaminants/arsenic.html'); await m.screenshot({path:'/workspace/everoak/screens/arsenic-mobile.png',fullPage:true});
  console.log('errors:',errors); await b.close();
})();
