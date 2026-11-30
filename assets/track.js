/* Privacy-respecting event hooks. Sends EVENT NAMES ONLY (never test values, states, or URLs with #hash).
   No-op unless GoatCounter is installed (site.config.json -> analytics.goatcounter_code). Cloudflare Web Analytics
   (if enabled) records page views only; it has no custom events, and the decoder never puts results in the path or query. */
(function(){
  var ALLOWED={decoder_run:1,decoder_example:1,decoder_share_copy:1,softener_run:1,lab_state_select:1};
  function send(name){
    try{
      if(!(ALLOWED[name]||/^outbound_click_[a-z0-9_]+$/.test(name))) return;
      if(window.goatcounter && window.goatcounter.count) window.goatcounter.count({path:'event/'+name,title:name,event:true});
    }catch(e){}
  }
  window.wtdTrack=send;
  document.addEventListener('click',function(e){
    var a=e.target.closest && e.target.closest('a[data-partner]');
    if(a) send('outbound_click_'+a.getAttribute('data-partner').replace(/[^a-z0-9_]/g,''));
  },true);
})();
