(function(){
const f=document.getElementById('soft-form'); if(!f) return;
const q=new URLSearchParams(location.search); if(q.get('gpg')){f.hard.value=q.get('gpg');f.hu.value='gpg';} if(q.get('iron')) f.iron.value=q.get('iron');
const classes=[16000,24000,32000,40000,48000,64000,80000,96000,110000];
function calc(e){ if(e) e.preventDefault();
  const ppl=+f.people.value||0, gal=+f.gal.value||75, days=+f.days.value||3; let hard=+f.hard.value||0; if(f.hu.value!=='gpg') hard=hard/17.1; const iron=+f.iron.value||0, ironf=+f.ironf.value||4;
  const bad=(m)=>{ const r=document.getElementById('soft-out'); r.hidden=false; r.innerHTML='<div class="notice" role="alert">'+m+'</div>'; };
  if(!(+f.people.value>=1)) return bad('Enter at least 1 person in the home.');
  if(!(hard>0)) return bad('Enter your water hardness from your lab report (mg/L as CaCO3, or gpg). If your result is zero, the water is soft and you don\u2019t need a softener.');
  if(hard<0||iron<0) return bad('Hardness and iron can\u2019t be negative.');
  const eff=hard+iron*ironf; const daily=ppl*gal; const load=daily*eff; const need=load*days;
  // Nelsen worked example: 21,600 grains needed -> 32,000-grain class (ratio ~0.675). Estimate only.
  const cls=classes.find(c=>c*0.675>=need);
  let h=`<h2>Result</h2><table><tr><th>Daily water use</th><td>${daily.toLocaleString()} gallons (${ppl} × ${gal})</td></tr><tr><th>Effective hardness</th><td>${eff.toFixed(1)} gpg (${hard.toFixed(1)} hardness + ${iron} ppm iron × ${ironf})</td></tr><tr><th>Daily grain load</th><td>${Math.round(load).toLocaleString()} grains/day</td></tr><tr><th>Capacity needed between regenerations</th><td><strong>${Math.round(need).toLocaleString()} grains</strong> (${days}-day regeneration)</td></tr><tr><th>Estimated nominal size class</th><td>${cls?`<strong>${cls.toLocaleString()}-grain class</strong>`:'Larger than 110,000-grain class: consider twin-tank or commercial sizing'}<br><span class="small muted">Estimate: nominal ratings assume maximum salt; real capacity at an efficient salt dose is lower. Scaled from Nelsen's worked example (21,600 grains needed → 32,000-grain class). Confirm against the manufacturer's salt-adjusted capacity.</span></td></tr></table>`;
  if(iron>1) h+=`<p class="notice">Iron above 1 ppm should usually be treated separately (oxidation/filtration) rather than relying on the softener alone (Nelsen). <a href="contaminants/iron.html">Iron guide →</a></p>`;
  if(hard<=3.5) h+=`<p class="notice">At ${hard.toFixed(1)} gpg (≤60 mg/L) your water is classified as soft by USGS; a softener may not be needed.</p>`;
  h+=`<p class="small">Sizing is an estimate. Confirm hardness and iron with a <a href="labs.html">certified-lab</a> result before buying.</p>`;
  const r=document.getElementById('soft-out'); r.hidden=false; r.innerHTML=h; if(e&&window.wtdTrack) window.wtdTrack('softener_run');
}
f.addEventListener('submit',calc); if(q.get('gpg')) calc();
})();
