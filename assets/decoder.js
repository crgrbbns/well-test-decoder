(function(){
const D=window.WTD_DATA, C=D.contaminants, T=D.treatments, S=D.sources;
const byId=Object.fromEntries(C.map(c=>[c.id,c]));
const PRIMARY=["coliform","ecoli","nitrate","arsenic","lead","copper","iron","manganese","hardness","ph","tds","h2s","fluoride","sulfate","chloride","uranium","pfoa","pfos"];
const form=document.getElementById('decoder-form'); if(!form) return;
const prim=document.getElementById('fields-primary'), more=document.getElementById('fields-more');
function unitOpts(c){ if(c.unit==='pCi/L') return ['pCi/L']; if(c.unit==='ng/L') return ['ng/L (ppt)','µg/L (ppb)','mg/L (ppm)']; if(c.type==='hardness') return ['mg/L (ppm)','gpg']; return ['mg/L (ppm)','µg/L (ppb)','ng/L (ppt)']; }
function field(c){
  const w=document.createElement('div'); const id='f-'+c.id;
  if(c.type==='presence'){ w.innerHTML=`<label for="${id}">${c.name}</label><select id="${id}" name="${c.id}"><option value="">Not tested</option><option value="absent">Absent / negative</option><option value="present">Present / positive${c.id==='h2s'?' (I smell it)':''}</option></select>`; }
  else if(c.type==='range'){ w.innerHTML=`<label for="${id}">${c.name}</label><input id="${id}" name="${c.id}" inputmode="decimal" placeholder="e.g. 7.1" autocomplete="off">`; }
  else { w.innerHTML=`<label for="${id}">${c.name}</label><div class="row"><input id="${id}" name="${c.id}" inputmode="decimal" placeholder="value, ND, or <0.001" autocomplete="off"><select aria-label="${c.name} unit" name="${c.id}__u">${unitOpts(c).map(u=>`<option>${u}</option>`).join('')}</select></div>`; }
  if(c.id==='nitrate'||c.id==='nitrite'){ const n=document.createElement('span'); n.className='small muted'; n.textContent='Enter as nitrogen ("as N"). If your report says "as NO3", divide nitrate by 4.43 first (nitrite by 3.29).'; w.appendChild(n); }
  return w;
}
C.forEach(c=>{(PRIMARY.includes(c.id)?prim:more).appendChild(field(c));});
function toBase(v,u,c){ // convert to contaminant unit
  if(c.unit==='pCi/L') return v;
  let mg = u.startsWith('µg')? v/1000 : u.startsWith('ng')? v/1e6 : u==='gpg'? v*17.1 : v;
  if(c.unit==='ng/L') return mg*1e6; return mg;
}
function fmt(x,unit){ if(x===0) return '0 '+unit; const a=Math.abs(x); const s=a>=100?x.toFixed(0):a>=1?x.toFixed(2):a>=0.01?x.toFixed(3):x.toPrecision(2); return (s.indexOf('.')>=0?s.replace(/\.?0+$/,''):s)+' '+unit; }
function srcLinks(c){ return c.src.map(k=>`<a href="${S[k].url}" rel="noopener" target="_blank">${S[k].title.split(':')[0]}</a>`).join(' · '); }
function page(c){ return c.slug?` <a href="contaminants/${c.slug}.html">Learn more about ${c.name.split(' (')[0].toLowerCase()} →</a>`:''; }
function evaluate(){
  const fd=new FormData(form); const out=[]; const tested=[]; const bad=[];
  C.forEach(c=>{
    const raw=(fd.get(c.id)||'').toString().trim(); if(!raw) return;
    tested.push(c.id);
    if(c.type==='presence'){ if(raw==='present') out.push({c,sev:c.health?3:1,head:c.id==='ecoli'?'Present: do not drink untreated water':'Present',val:'Positive'}); else out.push({c,sev:0,head:'Not detected',val:'Negative'}); return; }
    const isND=/^(nd|bdl|non.?detect(ed)?|not detected)$/i.test(raw);
    const lt=/^<\s*([0-9][0-9,]*\.?[0-9]*|\.[0-9]+)$/.exec(raw);
    if(isND){ out.push({c,sev:0,head:'Below the lab\'s detection limit',val:raw}); return; }
    const numTxt=(lt?lt[1]:raw).replace(/,/g,'');
    let v=/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(numTxt)?parseFloat(numTxt):NaN;
    if(isNaN(v) || (c.type==='range' && (v<0||v>14))){ bad.push(c.name.split(' (')[0]+': \u201c'+raw.replace(/[<>&]/g,'')+'\u201d'); tested.pop(); return; }
    if(lt && c.type!=='range' && c.type!=='hardness'){ const u0=(fd.get(c.id+'__u')||'').toString(); const bb=toBase(v,u0,c); const lim0=c.mcl??c.al; if(lim0!=null && bb>lim0){ out.push({c,sev:2,head:`Detection limit (${fmt(bb,c.unit)}) is above the EPA limit (${fmt(lim0,c.unit)}): result can\u2019t show compliance`,val:raw,dl:true}); return; } out.push({c,sev:0,head:'Below the lab\'s detection limit',val:raw}); return; }
    if(lt){ out.push({c,sev:0,head:'Below the lab\'s detection limit',val:raw}); return; }
    if(c.type==='range'){ if(v<c.low) out.push({c,sev:1,head:`Low (acidic): below ${c.low}`,val:'pH '+v,lowph:true}); else if(v>c.high) out.push({c,sev:1,head:`High: above ${c.high}`,val:'pH '+v}); else out.push({c,sev:0,head:'Within the 6.5–8.5 guideline',val:'pH '+v}); return; }
    const u=(fd.get(c.id+'__u')||'').toString(); const b=toBase(v,u,c);
    if(c.type==='hardness'){ const gpg=b/17.1; const cls=b<=60?'Soft':b<=120?'Moderately hard':b<=180?'Hard':'Very hard'; out.push({c,sev:b>120?1:0,head:`${cls} (${gpg.toFixed(1)} gpg)`,val:fmt(b,'mg/L as CaCO3'),hard:gpg}); return; }
    const lim=c.mcl??c.al; const vs=fmt(b,c.unit);
    if(lim!=null && b>lim){ out.push({c,sev:3,head:`Above the EPA health-based limit (${fmt(lim,c.unit)})`,val:vs}); return; }
    if(c.id==='lead' && b>0){ out.push({c,sev:2,head:b>c.al_future?`Above the 0.010 mg/L action level that takes effect for public systems Nov 1, 2027`:`Detected. EPA's health goal for lead is zero`,val:vs}); return; }
    if(c.ha!=null && b>c.ha){ out.push({c,sev:2,head:`Above EPA's lifetime health advisory (${fmt(c.ha,c.unit)})`,val:vs}); return; }
    if(c.smcl!=null && b>c.smcl){ out.push({c,sev:1,head:`Above the EPA aesthetic (nuisance) guideline (${fmt(c.smcl,c.unit)})`,val:vs}); return; }
    out.push({c,sev:0,head:lim!=null?`Below the EPA limit (${fmt(lim,c.unit)})`:c.smcl!=null?`Below the EPA guideline (${fmt(c.smcl,c.unit)})`:'No federal limit exceeded',val:vs});
  });
  render(out,tested,bad);
}
function shareLink(){ const fd=new FormData(form); const q=new URLSearchParams(); for(const [k,v] of fd.entries()) if(v && !(k.endsWith('__u')&&!fd.get(k.slice(0,-3)))) q.set(k,v); return location.href.split('#')[0]+'#'+q.toString(); }
function track(n){ if(window.wtdTrack) window.wtdTrack(n); }
const cls={3:'s-health',2:'s-adv',1:'s-nuis',0:'s-ok'}; const lab={3:'Health concern',2:'Advisory',1:'Nuisance / aesthetic',0:'Within limit'};
function render(out,tested,bad){
  const box=document.getElementById('results'); box.hidden=false;
  const badHtml=(bad&&bad.length)?`<div class="notice" role="alert"><strong>We couldn\u2019t read ${bad.length===1?'one entry':bad.length+' entries'}, so ${bad.length===1?'it was':'they were'} left out:</strong> ${bad.join('; ')}. Use plain numbers (for example 0.012), or ND / &lt;0.001 for \u201cnot detected\u201d. Negative numbers and text aren\u2019t accepted.</div>`:'';
  if(!out.length){ box.innerHTML=(bad&&bad.length?'':'<h2>Your results</h2>')+(badHtml||'<p>Enter at least one result above, then press \u201cDecode my results\u201d.</p>'); return; }
  out.sort((a,b)=>b.sev-a.sev);
  const problems=out.filter(o=>o.sev>0);
  let h=badHtml+`<h2>Your results</h2><p class="muted small">${problems.length} of ${out.length} entered results need attention. This is an educational summary based on federal guidelines, not a medical or engineering diagnosis.</p><div class="safety" role="note"><strong>Not a guarantee of safety.</strong> These flags cover only what you entered. &ldquo;Within limit&rdquo; results do not prove your water is safe; untested contaminants may be present. Retest via a <a href="labs.html">state-certified lab</a> before relying on these results or buying treatment.</div>`;
  out.forEach(o=>{ h+=`<div class="res ${cls[o.sev]}"><h3>${o.c.name}: ${o.head}</h3><p><span class="tag">${lab[o.sev]}</span><span class="tag">Your result: ${o.val}</span></p>${o.sev>0?`<p>${o.c.plain}</p><p><strong>What to do:</strong> ${o.c.action}</p><p class="small"><strong>Treatment options:</strong> ${o.c.treat.map(t=>T[t].name).join('; ')}</p>`:''}<p class="small muted">Source: ${srcLinks(o.c)}.${page(o.c)}</p></div>`; });
  // plan
  if(problems.length){
    const order=['shock','neutralizer','oxfilter','aeration','softener','chlorinator','uv','anion','adsorptive','carbon','ro','distill'];
    const pick={}; problems.forEach(o=>{ const t=o.c.treat[0]; (pick[t]=pick[t]||[]).push(o.c.name.split(' (')[0]); });
    // RO also covers other POU health issues
    const steps=order.filter(t=>pick[t]);
    h+=`<div class="card"><h2>A typical treatment order for these results</h2><p class="small muted">Problems are usually treated in this sequence (disinfect and fix pH first, remove iron/manganese/odor before softening or UV, then polish drinking water at one tap). Each step lists the first-choice method for the problems it addresses; see each result above for alternatives.</p><ol>`;
    steps.forEach(t=>{ h+=`<li><strong>${T[t].name}</strong> <span class="tag">${T[t].where}</span>${T[t].nsf?`<span class="tag">Look for ${T[t].nsf}</span>`:''}<br><span class="small">For: ${pick[t].join(', ')}. ${T[t].note}</span></li>`; });
    h+=`</ol><p class="small">Before buying anything: confirm with a retest at a <a href="labs.html">state-certified lab</a>, and choose equipment certified for the specific contaminant (<a href="${S.nsf.url}" target="_blank" rel="noopener">NSF standards explained</a>). Treatment mapping: <a href="${S.vt_table.url}" target="_blank" rel="noopener">Vermont Dept. of Health treatment table</a>, <a href="${S.cdc_home.url}" target="_blank" rel="noopener">CDC</a>.</p>`;
    const hard=out.find(o=>o.hard); if(hard) h+=`<p><a class="btn" href="softener.html?gpg=${hard.hard.toFixed(1)}${(()=>{const i=out.find(o=>o.c.id==='iron');return i?'&iron='+parseFloat(i.val):''})()}">Size a softener for ${hard.hard.toFixed(1)} gpg →</a></p>`;
    const ws=steps.some(t=>['oxfilter','aeration','softener'].includes(t)); if(ws && window.wtdCta) h+=window.wtdCta('springwell',steps.includes('softener')&&!steps.some(t=>['oxfilter','aeration'].includes(t))?'softener':null);
    h+=`</div>`;
  }
  const missing=['coliform','nitrate','ph','tds'].filter(x=>!tested.includes(x));
  if(missing.length) h+=`<div class="notice"><strong>Missing from your report:</strong> ${missing.map(x=>byId[x].name).join(', ')}. CDC and EPA recommend testing private wells every year for total coliform bacteria, nitrates, total dissolved solids and pH (<a href="${S.cdc_test.url}" target="_blank" rel="noopener">CDC</a>). <a href="labs.html">Find a certified lab in your state →</a></div>`+(window.wtdCta?window.wtdCta('tapscore'):'');
  h+=`<p class="noprint"><button type="button" class="secondary" onclick="window.print()">Print / save as PDF</button> <button type="button" class="secondary" id="btn-share">Copy private share link</button> <span class="small muted" id="share-msg"></span></p>`;
  box.innerHTML=h; box.scrollIntoView({behavior:'smooth',block:'start'});
  const sb=document.getElementById('btn-share'); if(sb) sb.addEventListener('click',()=>{ const u=shareLink(); const m=document.getElementById('share-msg'); (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{m.textContent='Copied. Your results are inside this link; share it only with people you trust.';},()=>{prompt('Copy this link (it contains your results):',u);}); track('decoder_share_copy'); });
}
form.addEventListener('submit',e=>{e.preventDefault();evaluate();track('decoder_run');});
document.getElementById('btn-example').addEventListener('click',()=>{ const ex={coliform:'present',nitrate:'4.2',iron:'1.8',manganese:'0.12',hardness:'290',ph:'6.2',arsenic:'14',h2s:'present'}; form.reset(); for(const k in ex){ const el=form.elements[k]; if(el) el.value=ex[k]; } form.elements['arsenic__u'].value='µg/L (ppb)'; evaluate(); track('decoder_example'); });
// restore from hash
if(location.hash.length>1){ const q=new URLSearchParams(location.hash.slice(1)); let any=false; for(const [k,v] of q){ const el=form.elements[k]; if(el){el.value=v;any=true;} } if(any){ evaluate(); history.replaceState(null,'',location.pathname+location.search); } }
})();
