const { chromium } = require('/workspace/everoak/qa/node_modules/playwright');
const BASE=process.env.BASE||'http://localhost:8765';
const cases={
 normal:{coliform:'absent',ecoli:'absent',nitrate:'2',arsenic:'2',arsenic__u:'µg/L (ppb)',lead:'ND',iron:'0.1',ph:'7.4',tds:'320',hardness:'80'},
 highArsenic:{arsenic:'25',arsenic__u:'µg/L (ppb)'},
 arsenicMgL:{arsenic:'0.025'},
 arsenicAtLimit:{arsenic:'10',arsenic__u:'µg/L (ppb)'},
 nitrateHigh:{nitrate:'14.5'},
 nitrateAtLimit:{nitrate:'10'},
 coliform:{coliform:'present'},
 ecoli:{ecoli:'present'},
 hardIron:{hardness:'18',hardness__u:'gpg',iron:'2.5',manganese:'0.2'},
 ppbMn:{manganese:'120',manganese__u:'µg/L (ppb)'},
 lead:{lead:'12',lead__u:'µg/L (ppb)'},
 lead16:{lead:'16',lead__u:'µg/L (ppb)'},
 leadND:{lead:'<0.001'},
 pfoa:{pfoa:'6',pfoa__u:'ng/L (ppt)'},
 pfoaMg:{pfoa:'0.000006'},
 uranium:{uranium:'45',uranium__u:'µg/L (ppb)'},
 fluoride:{fluoride:'5'},
 ph:{ph:'5.9'},
 phHigh:{ph:'9.1'},
 typo:{nitrate:'abc',arsenic:'1o'},
 negative:{nitrate:'-5'},
 commas:{tds:'1,200'},
 blank:{},
 sulfate:{sulfate:'300'},
 chloride:{chloride:'250'},
 nitrateDL:{nitrate:'<20'},
 nitrateLT:{nitrate:'<0.5'},
 ndWord:{arsenic:'ND'},
 phBad:{ph:'75'},
 mixed:{nitrate:'0.002',nitrate__u:'mg/L (ppm)',arsenic:'8',arsenic__u:'µg/L (ppb)',lead:'5000',lead__u:'ng/L (ppt)',hardness:'12',hardness__u:'gpg'},
 comma7:{ph:'7,5'},
 onlyOk:{ph:'7.0'},
};
(async()=>{const b=await chromium.launch();const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
for(const [name,c] of Object.entries(cases)){
 await pg.goto(BASE+'/index.html'); await pg.evaluate(()=>document.getElementById('decoder-form').reset());
 for(const [k,v] of Object.entries(c)){ await pg.evaluate(([k,v])=>{const f=document.getElementById('decoder-form');const el=f.elements[k]; if(!el) throw new Error('nofield '+k); el.value=v;},[k,v]); }
 await pg.click('button[type=submit]'); await pg.waitForTimeout(150);
 const r=await pg.evaluate(()=>{const bx=document.getElementById('results'); if(bx.hidden) return ['(hidden)']; return [...bx.querySelectorAll('.res h3')].map(h=>h.textContent+' ['+h.parentElement.querySelector('.tag').textContent+' | '+h.parentElement.querySelectorAll('.tag')[1].textContent+']').concat([...bx.querySelectorAll('.notice')].map(n=>'NOTICE: '+n.textContent.slice(0,130)),bx.querySelector('h2')&&bx.querySelectorAll('.res').length===0?['TEXT: '+bx.textContent.slice(0,200)]:[]);});
 console.log('##',name,JSON.stringify(c)); r.forEach(x=>console.log('  ',x));
}
console.log('pageerrors',errs); await b.close();})();
