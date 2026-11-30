(function(){
const L=window.WTD_LABS; const sel=document.getElementById('state'); if(!sel) return;
L.slice().sort((a,b)=>a.state.localeCompare(b.state)).forEach(s=>{const o=document.createElement('option');o.value=s.abbr;o.textContent=s.state;sel.appendChild(o);});
sel.addEventListener('change',()=>{ if(sel.value&&window.wtdTrack) window.wtdTrack('lab_state_select'); const s=L.find(x=>x.abbr===sel.value); const out=document.getElementById('lab-out'); if(!s){out.hidden=true;return;}
  const isMail=u=>u&&u.startsWith('mailto:');
  out.hidden=false; out.innerHTML=`<h2>${s.state}</h2><p><strong>Certification program:</strong> <a href="${s.program_url}" target="_blank" rel="noopener">${s.program_url.replace(/^https?:\/\//,'').slice(0,70)}</a></p><p><strong>Certified drinking-water lab list:</strong> ${s.list_url?(isMail(s.list_url)?`not posted online. Request it by email: <a href="${s.list_url}">${s.list_url.slice(7)}</a>`:`<a href="${s.list_url}" target="_blank" rel="noopener">open the official list</a>`):'not available online; contact the program above.'}</p><p class="small muted">Source: EPA, "State Certification Programs Certify Laboratories to Conduct Drinking Water Analyses" (Aug 2025 PDF), retrieved 2026-11-28. When you call a lab, ask whether it accepts private-well samples and is certified for each test you need.${s.note?' Note: '+s.note:''}</p>`; });
})();
